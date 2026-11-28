'use client';

import React from 'react';
import { IS_DEMO_MODE } from '../../lib/demo';
import { DEMO_OPTIMIZER_RESULT, DEMO_PARITY } from '../../lib/demo/demoData';
import { fmtINR, fmtINRPerT, fmtCr } from '../../lib/format';

/**
 * Renders the full optimizer result and landed cost breakdown for DEMO MODE.
 */
export function DemoOptimizerPanel() {
  if (!IS_DEMO_MODE) return null;

  const opt = DEMO_OPTIMIZER_RESULT;
  const p = DEMO_PARITY;

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* ─── OPTIMIZER RESULT ───────────────────────────────── */}
      <div
        style={{
          background: '#fafbf8',
          border: '1px solid #e7e9df',
          borderRadius: 10,
          padding: '20px 24px',
        }}
      >
        <div style={{ fontSize: 10, color: '#727a6c', fontWeight: 700, letterSpacing: '0.08em', marginBottom: 8 }}>
          DEMO · MILP OPTIMIZER RESULT · 12-WEEK HORIZON
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
          {[
            { label: 'Domestic Purchase', value: `${opt.domestic_tonnes.toLocaleString()} tonnes`, color: '#1f241a' },
            { label: 'Import Tranche', value: `${opt.import_tonnes.toLocaleString()} tonnes`, color: '#1f241a' },
            { label: 'Total Cost', value: fmtCr(opt.total_cost_inr), color: '#3c6b2f' },
            { label: 'Expected Savings', value: fmtCr(opt.expected_savings_inr), color: '#3c6b2f' },
            { label: 'Fill Rate', value: `${opt.fill_rate_pct}%`, color: '#3c6b2f' },
            { label: 'Stockout Weeks', value: `${opt.stockout_weeks}`, color: '#1f241a' },
          ].map((m) => (
            <div
              key={m.label}
              style={{
                background: '#fff',
                border: '1px solid #e7e9df',
                borderRadius: 8,
                padding: '12px 14px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 10, color: '#727a6c', fontWeight: 700, marginBottom: 4 }}>{m.label.toUpperCase()}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: m.color }}>{m.value}</div>
            </div>
          ))}
        </div>

        {/* Supplier allocation */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#3c5c2f', marginBottom: 8 }}>SUPPLIER ALLOCATION</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: '#f0f4ee' }}>
                <th style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 700, color: '#3c5c2f', fontSize: 10 }}>SUPPLIER</th>
                <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, color: '#3c5c2f', fontSize: 10 }}>TONNES</th>
                <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, color: '#3c5c2f', fontSize: 10 }}>COST/T</th>
                <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, color: '#3c5c2f', fontSize: 10 }}>TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {opt.supplier_allocation.map((s, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #e7e9df' }}>
                  <td style={{ padding: '8px 10px', color: '#1f241a' }}>{s.supplier}</td>
                  <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }}>{s.tonnes.toLocaleString()} t</td>
                  <td style={{ padding: '8px 10px', textAlign: 'right' }}>{fmtINRPerT(s.cost_inr_per_t)}</td>
                  <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }}>{fmtINR(s.total_inr)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Inventory projection */}
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#3c5c2f', marginBottom: 8 }}>INVENTORY PROJECTION (TONNES)</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {opt.inventory_projection.map((t, i) => {
              const isSafe = t >= 800;
              return (
                <div
                  key={i}
                  style={{
                    background: isSafe ? '#f0f7ec' : '#fdf2f2',
                    border: `1px solid ${isSafe ? '#c8e0b4' : '#f2c7c7'}`,
                    borderRadius: 6,
                    padding: '6px 10px',
                    textAlign: 'center',
                    minWidth: 64,
                  }}
                >
                  <div style={{ fontSize: 9, color: '#727a6c', fontWeight: 700 }}>WK {i}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: isSafe ? '#1f241a' : '#a54c39' }}>
                    {t.toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ─── LANDED COST BREAKDOWN ──────────────────────────── */}
      <div
        style={{
          background: '#fafbf8',
          border: '1px solid #e7e9df',
          borderRadius: 10,
          padding: '20px 24px',
        }}
      >
        <div style={{ fontSize: 10, color: '#727a6c', fontWeight: 700, letterSpacing: '0.08em', marginBottom: 16 }}>
          DEMO · LANDED COST CALCULATION · INR/TONNE
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Domestic */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#3c5c2f', marginBottom: 10 }}>DOMESTIC ROUTE</div>
            {[
              { label: 'Mandi Spot Price', value: p.domestic.spot_price_inr_per_t },
              { label: '+ Mandi Tax (1.5%)', value: p.domestic.mandi_tax_inr_per_t },
              { label: '+ Commission (1%)', value: p.domestic.commission_inr_per_t },
              { label: '+ Inland Freight', value: p.domestic.freight_inr_per_t },
              { label: '+ Handling', value: p.domestic.handling_inr_per_t },
              { label: '+ Shrinkage', value: p.domestic.shrinkage_inr_per_t },
            ].map((row) => (
              <div
                key={row.label}
                style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #f0f4ee', fontSize: 12 }}
              >
                <span style={{ color: '#555d4e' }}>{row.label}</span>
                <span style={{ fontWeight: 600, color: '#1f241a' }}>{fmtINRPerT(row.value)}</span>
              </div>
            ))}
            <div
              style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', marginTop: 4, fontSize: 14, fontWeight: 700, color: '#3c6b2f', borderTop: '2px solid #c8e0b4' }}
            >
              <span>= DOMESTIC LANDED</span>
              <span>{fmtINRPerT(p.domestic.total_delivered_inr_per_t)}</span>
            </div>
          </div>

          {/* Import */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#8b5c20', marginBottom: 10 }}>IMPORT ROUTE</div>
            {[
              { label: `CBOT (${p.import.cbot_price_usd_per_t} USD/t × ₹${p.import.fx_rate_inr_per_usd})`, value: Math.round(p.import.cbot_price_usd_per_t * p.import.fx_rate_inr_per_usd) },
              { label: `+ Ocean Freight (${p.import.ocean_freight_usd_per_t ?? 54} USD/t)`, value: Math.round((p.import.ocean_freight_usd_per_t ?? 54) * p.import.fx_rate_inr_per_usd) },
              { label: '+ Insurance + Port charges', value: Math.round(p.import.cif_inr_per_t * 0.015) },
              { label: '+ Import Duty (Basic + Cess)', value: p.import.duty_inr_per_t + p.import.cess_inr_per_t },
              { label: '+ Port Handling', value: p.import.port_handling_inr_per_t },
              { label: '+ Inland Transport', value: p.import.inland_transit_inr_per_t },
              { label: '+ Financing + Risk Buffer', value: p.import.finance_cost_inr_per_t + p.import.price_risk_buffer_inr_per_t },
            ].map((row) => (
              <div
                key={row.label}
                style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #f0f4ee', fontSize: 12 }}
              >
                <span style={{ color: '#555d4e' }}>{row.label}</span>
                <span style={{ fontWeight: 600, color: '#1f241a' }}>{fmtINRPerT(row.value)}</span>
              </div>
            ))}
            <div
              style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', marginTop: 4, fontSize: 14, fontWeight: 700, color: '#a54c39', borderTop: '2px solid #f2c7c7' }}
            >
              <span>= IMPORT LANDED</span>
              <span>{fmtINRPerT(p.import.total_delivered_inr_per_t)}</span>
            </div>
          </div>
        </div>

        {/* Gap highlight */}
        <div
          style={{
            marginTop: 16,
            padding: '12px 16px',
            background: '#f0f7ec',
            border: '1px solid #c8e0b4',
            borderRadius: 8,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 700, color: '#3c5c2f' }}>
            Domestic is cheaper by
          </span>
          <span style={{ fontSize: 20, fontWeight: 700, color: '#3c6b2f' }}>
            {fmtINRPerT(p.parity_gap_inr_per_t)} / tonne
          </span>
        </div>
      </div>
    </div>
  );
}
