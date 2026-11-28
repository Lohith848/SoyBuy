"""API-level regression tests for the five operational CSV upload kinds.

The API uses a stub connection so these tests exercise the real multipart routes,
kind dispatch, row validators and insert selection without requiring a live DB.
"""

from __future__ import annotations

from contextlib import contextmanager

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.routers import uploads as uploads_router


SAMPLES = [
    (
        "purchases",
        "purchases.csv",
        "purchase_date,route,supplier,quantity,price\n2024-01-02,domestic,Vendor A,12.5,50000\n",
        ("purchase_date", "route", "supplier", "quantity", "price"),
        "insert into purchases",
    ),
    (
        "stock",
        "stock.csv",
        "snapshot_date,quantity\n2024-01-03,120\n",
        ("snapshot_date", "quantity"),
        "insert into stock_snapshots",
    ),
    (
        "consumption",
        "consumption.csv",
        "period_start,period_end,quantity\n2024-01-01,2024-01-07,80\n",
        ("period_start", "period_end", "quantity"),
        "insert into consumption_records",
    ),
    (
        "lead_times",
        "lead_times.csv",
        "route,supplier,origin,lead_days,effective_from\nimport,Vendor B,Brazil,35,2024-01-01\n",
        ("route", "supplier", "origin", "lead_days", "effective_from"),
        "insert into lead_time_profiles",
    ),
    (
        "pipeline",
        "pipeline.csv",
        "route,supplier,order_date,expected_arrival_date,quantity\nimport,Vendor C,2024-01-01,2024-02-05,25\n",
        ("route", "supplier", "order_date", "expected_arrival_date", "quantity"),
        "insert into pipeline_orders",
    ),
]


class RecordingConnection:
    def __init__(self) -> None:
        self.statements: list[str] = []

    def execute(self, statement, params=None):
        self.statements.append(str(statement).lower())
        return None


@pytest.mark.parametrize("kind,filename,csv_content,headers,insert_sql", SAMPLES)
def test_operational_csv_validate_and_upload(
    monkeypatch, kind, filename, csv_content, headers, insert_sql
):
    connection = RecordingConnection()

    @contextmanager
    def fake_connection():
        yield connection

    monkeypatch.setattr(uploads_router, "get_connection", fake_connection)
    client = TestClient(app)
    payload = (filename, csv_content.encode("utf-8"), "text/csv")

    validation = client.post(
        "/api/v1/uploads/validate",
        data={"kind": kind},
        files={"file": payload},
    )
    assert validation.status_code == 200, validation.text
    validation_result = validation.json()
    assert validation_result["kind"] == kind
    assert validation_result["total_rows"] == 1
    assert validation_result["valid_rows"] == 1
    assert validation_result["invalid_rows"] == 0
    assert validation_result["duplicate_rows"] == 0
    assert tuple(validation_result["columns"]) == headers

    uploaded = client.post(
        "/api/v1/uploads",
        data={"kind": kind, "mode": "partial"},
        files={"file": payload},
    )
    assert uploaded.status_code == 200, uploaded.text
    upload_result = uploaded.json()
    assert upload_result["kind"] == kind
    assert upload_result["total_rows"] == 1
    assert upload_result["loaded_rows"] == 1
    assert upload_result["rejected_rows"] == 0
    assert upload_result["status"] == "loaded"
    assert any(insert_sql in statement for statement in connection.statements)
