"""CSV row validator unit tests for the distinct operational upload schemas."""

from __future__ import annotations

import csv
import io

import pytest

from app.routers.uploads import _canonical_kind, _validate_row


@pytest.mark.parametrize(
    "kind,headers,row",
    [
        (
            "purchases",
            ["purchase_date", "route", "supplier", "quantity", "price"],
            {"purchase_date": "2024-01-02", "route": "domestic", "supplier": "Vendor A", "quantity": "12.5", "price": "50000"},
        ),
        ("stock", ["snapshot_date", "quantity"], {"snapshot_date": "2024-01-03", "quantity": "120"}),
        (
            "consumption",
            ["period_start", "period_end", "quantity"],
            {"period_start": "2024-01-01", "period_end": "2024-01-07", "quantity": "80"},
        ),
        (
            "lead_times",
            ["route", "supplier", "origin", "lead_days", "effective_from"],
            {"route": "import", "supplier": "Vendor B", "origin": "Brazil", "lead_days": "35", "effective_from": "2024-01-01"},
        ),
        (
            "pipeline",
            ["route", "supplier", "order_date", "expected_arrival_date", "quantity"],
            {"route": "import", "supplier": "Vendor C", "order_date": "2024-01-01", "expected_arrival_date": "2024-02-05", "quantity": "25"},
        ),
    ],
)
def test_kind_uses_its_own_contract(kind, headers, row):
    # Exercise CSV's actual header/row mapping as the route receives it.
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=headers)
    writer.writeheader()
    writer.writerow(row)
    parsed = next(csv.DictReader(io.StringIO(output.getvalue())))

    params = _validate_row(_canonical_kind(kind), parsed)
    assert params
    assert len(parsed.keys() - set(headers)) == 0
    assert params.get("order_date") is not None if kind == "pipeline" else True
    assert params.get("effective_from") is not None if kind == "lead_times" else True
