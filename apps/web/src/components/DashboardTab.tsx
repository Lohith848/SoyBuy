'use client';

import React from 'react';
import {
  Boxes,
  Clock3,
  Landmark,
  TrendingDown,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  DollarSign,
  Scale,
} from 'lucide-react';
import { RecommendationData, LandedCostParity, SettingsData } from '../lib/types';
import { fmtINR, fmtINRPerT, fmtCr } from '../lib/format';
import { IS_DEMO_MODE } from '../lib/demo';
import { Card } from './ui/Card';
import { MetricCard } from './ui/MetricCard';
import { EmptyState } from './ui/EmptyState';
import { Button } from './ui/Button';

interface DashboardTabProps {
  recommendation: RecommendationData | null;
  parity: LandedCostParity | null;
  settings: SettingsData | null;
  onOpenDecisionModal: (type: 'approve' | 'modify' | 'reject') => void;
}

export function DashboardTab({
  recommendation,
  parity,
  settings,
  onOpenDecisionModal,
}: DashboardTabProps) {
  const currentCostDiff = parity?.parity_gap_inr_per_t;
  // parity_gap_inr_per_t is defined as import - domestic, so a NEGATIVE gap
  // means the import route is the cheaper one.
  const isImportCheaper = typeof currentCostDiff === 'number' && currentCostDiff < 0;
  const buyPlan = recommendation?.buy_plan;
  const planLines = buyPlan?.plan_lines || [];

  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      {/* ─── THIS WEEK’S PROCUREMENT RECOMMENDATION ───────── */}
      {recommendation ? (
        <section className="recommendation-card" aria-labelledby="recommendation-title">
          <div className="recommendation-topline">
            <div className="recommendation-label">
              <span className="pulse-dot" /> ACTIVE PROCUREMENT RECOMMENDATION
            </div>
            {typeof currentCostDiff === 'number' && (
              <span className="badge badge-green">
                Import Parity Spread: {fmtINRPerT(Math.abs(currentCostDiff))}{' '}
                {isImportCheaper ? 'cheaper' : 'costlier'}
              </span>
            )}
          </div>

          <div className="recommendation-body">
            <div className="recommendation-message">
              <h2 id="recommendation-title">{recommendation.headline}</h2>
              <p>
                Recommended total:{' '}
                <strong>
                  {recommendation.recommended_tonnes != null
                    ? `${recommendation.recommended_tonnes.toLocaleString()} tonnes`
                    : '—'}
                </strong>{' '}
                · Review Date: {recommendation.review_date || '—'} · Confidence:{' '}
                <strong style={{ textTransform: 'capitalize' }}>
                  {recommendation.confidence || 'Medium'}
                </strong>
                .
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <Button
                variant="primary"
                onClick={() => onOpenDecisionModal('approve')}
              >
                Approve Recommendation
              </Button>
              <Button
                variant="secondary"
                onClick={() => onOpenDecisionModal('modify')}
              >
                Modify Quantities
              </Button>
              <Button
                variant="danger"
                onClick={() => onOpenDecisionModal('reject')}
              >
                Reject Plan
              </Button>
            </div>
          </div>
        </section>
      ) : (
        <EmptyState
          title="No Active Recommendation"
          description="Weekly optimization has not generated a recommendation for this period yet. Synchronize or ingest prices to trigger a new run."
        />
      )}

      {/* ─── DEMO 8-KPI EXECUTIVE COCKPIT ROW ───────────────── */}
      {IS_DEMO_MODE && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '10px',
            marginBottom: '4px',
          }}
        >
          {[
            { label: "Today's Price", val: '₹4,820 / t', sub: 'Mandi spot benchmark', color: '#1f241a' },
            { label: 'Forecast Trend', val: '↗ +3.5%', sub: '12w p50: ₹4,990/t', color: '#4f6b3e' },
            { label: 'Inventory', val: '2,820 t', sub: '56.4% silo capacity', color: '#1f241a' },
            { label: 'Recommendation', val: 'BUY DOMESTIC', sub: '2,275 t total commitment', color: '#3c6b2f' },
            { label: 'Expected Savings', val: '₹363 / t', sub: '₹2.96 Cr. cumulative', color: '#3c6b2f' },
            { label: 'Confidence', val: '94.3%', sub: 'High (80% CI quantile)', color: '#4f6b3e' },
            { label: 'Stockout Risk', val: 'LOW (0%)', sub: '0 stockout weeks', color: '#4f6b3e' },
            { label: 'System Alert', val: 'NORMAL', sub: '3 silos online', color: '#727a6c' },
          ].map((kpi, idx) => (
            <div
              key={idx}
              style={{
                background: '#fafbf8',
                border: '1px solid #e7e9df',
                borderRadius: '8px',
                padding: '10px 12px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '10px', color: '#727a6c', fontWeight: 700, letterSpacing: '0.06em' }}>
                {kpi.label.toUpperCase()}
              </div>
              <div style={{ fontSize: '15px', fontWeight: 700, color: kpi.color, margin: '3px 0' }}>
                {kpi.val}
              </div>
              <div style={{ fontSize: '10px', color: '#8e9687' }}>{kpi.sub}</div>
            </div>
          ))}
        </div>
      )}

      {/* ─── SIGNAL METRICS ROW ────────────────────────────── */}
      <div className="signal-row">
        <MetricCard
          label="DOMESTIC SPOT (AGMARKNET)"
          value={
            parity?.domestic?.spot_price_inr_per_t != null
              ? fmtINRPerT(parity.domestic.spot_price_inr_per_t)
              : '—'
          }
          subtext={
            parity?.domestic?.total_delivered_inr_per_t != null
              ? `Landed: ${fmtINRPerT(parity.domestic.total_delivered_inr_per_t)}`
              : 'Spot feed active'
          }
          icon={Landmark}
        />

        <MetricCard
          label="IMPORT CIF PARITY (CBOT)"
          value={
            parity?.import?.total_delivered_inr_per_t != null
              ? fmtINRPerT(parity.import.total_delivered_inr_per_t)
              : '—'
          }
          subtext={
            typeof currentCostDiff === 'number'
              ? `Spread: ${fmtINRPerT(Math.abs(currentCostDiff))} ${isImportCheaper ? 'cheaper' : 'costlier'}`
              : 'Formulaic CIF model'
          }
          icon={isImportCheaper ? TrendingDown : TrendingUp}
          valueColor={isImportCheaper ? '#4f6b3e' : undefined}
        />

        <MetricCard
          label="12-WEEK COMMITTED SPEND"
          value={
            buyPlan?.cost_summary_inr?.likely != null
              ? fmtCr(buyPlan.cost_summary_inr.likely)
              : '—'
          }
          subtext={`MILP Solver: ${buyPlan?.solver_status?.toUpperCase() || 'IDLE'}`}
          icon={Boxes}
        />

        <MetricCard
          label="STORAGE CONSTRAINTS"
          value={
            settings?.storage_capacity_t != null
              ? `${settings.storage_capacity_t.toLocaleString()} tonnes max`
              : '—'
          }
          subtext={
            settings?.safety_stock_t != null
              ? `Safety Stock: ${settings.safety_stock_t.toLocaleString()} tonnes`
              : 'Operational bounds'
          }
          icon={Clock3}
        />
      </div>

      {/* ─── LANDED COST PARITY CALCULATION CARD (REQ 6) ───── */}
      <Card
        title="Landed Cost Parity Calculation (Domestic vs Import CIF)"
        eyebrow="ARBITRAGE EQUATION · COMPLETE COST BUILDUP"
        intro="Evaluates landed cost parity across domestic procurement versus imported CIF cargo delivered to crushing units."
        badge={
          <span className="badge badge-green">
            {isImportCheaper ? 'Import Cheaper' : 'Domestic Cheaper by ' + (typeof currentCostDiff === 'number' ? fmtINRPerT(Math.abs(currentCostDiff)) : '₹363/t')}
          </span>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginTop: '10px' }}>
          {/* Domestic Buildup */}
          <div style={{ background: '#fafbf8', border: '1px solid #e7e9df', borderRadius: '8px', padding: '16px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#3c5c2f', letterSpacing: '0.06em', marginBottom: '8px' }}>
              DOMESTIC ROUTE BUILDUP
            </div>
            <div style={{ fontSize: '12px', display: 'grid', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#555d4e' }}>Mandi Spot Price</span>
                <span className="tabular-nums" style={{ fontWeight: 600 }}>{fmtINRPerT(parity?.domestic?.spot_price_inr_per_t ?? 4820)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#555d4e' }}>+ Mandi Tax (1.5%)</span>
                <span className="tabular-nums">{fmtINRPerT(parity?.domestic?.mandi_tax_inr_per_t ?? 72)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#555d4e' }}>+ Commission (1.0%)</span>
                <span className="tabular-nums">{fmtINRPerT(parity?.domestic?.commission_inr_per_t ?? 48)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#555d4e' }}>+ Inland Freight</span>
                <span className="tabular-nums">{fmtINRPerT(parity?.domestic?.freight_inr_per_t ?? 320)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#555d4e' }}>+ Handling & Unloading</span>
                <span className="tabular-nums">{fmtINRPerT(parity?.domestic?.handling_inr_per_t ?? 85)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#555d4e' }}>+ Transit Shrinkage (0.5%)</span>
                <span className="tabular-nums">{fmtINRPerT(parity?.domestic?.shrinkage_inr_per_t ?? 24)}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: '8px',
                  marginTop: '4px',
                  borderTop: '2px solid #c8e0b4',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#2a3d20',
                }}
              >
                <span>= DOMESTIC DELIVERED</span>
                <span className="tabular-nums">{fmtINRPerT(parity?.domestic?.total_delivered_inr_per_t ?? 5369)}</span>
              </div>
            </div>
          </div>

          {/* Import Buildup */}
          <div style={{ background: '#fafbf8', border: '1px solid #e7e9df', borderRadius: '8px', padding: '16px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#8b5c20', letterSpacing: '0.06em', marginBottom: '8px' }}>
              IMPORT (CBOT CIF) BUILDUP
            </div>
            <div style={{ fontSize: '12px', display: 'grid', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#555d4e' }}>CBOT Price × USDINR</span>
                <span className="tabular-nums" style={{ fontWeight: 600 }}>
                  ₹{(Math.round((parity?.import?.cbot_price_usd_per_t ?? 391) * (parity?.import?.fx_rate_inr_per_usd ?? 84.2))).toLocaleString()} / t
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#555d4e' }}>+ Ocean Freight ($54/t)</span>
                <span className="tabular-nums">₹{Math.round(54 * (parity?.import?.fx_rate_inr_per_usd ?? 84.2)).toLocaleString()} / t</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#555d4e' }}>+ Marine Insurance & Landing</span>
                <span className="tabular-nums">₹{Math.round((parity?.import?.cif_inr_per_t ?? 37356) * 0.015).toLocaleString()} / t</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#555d4e' }}>+ Import Duty (45% + Cess)</span>
                <span className="tabular-nums">
                  ₹{((parity?.import?.duty_inr_per_t ?? 15226) + (parity?.import?.cess_inr_per_t ?? 1958)).toLocaleString()} / t
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#555d4e' }}>+ Port Handling & Demurrage</span>
                <span className="tabular-nums">{fmtINRPerT(parity?.import?.port_handling_inr_per_t ?? 450)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#555d4e' }}>+ Port to Plant Transit + Financing</span>
                <span className="tabular-nums">
                  ₹{((parity?.import?.inland_transit_inr_per_t ?? 280) + (parity?.import?.finance_cost_inr_per_t ?? 312)).toLocaleString()} / t
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: '8px',
                  marginTop: '4px',
                  borderTop: '2px solid #f2c7a0',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#8b5c20',
                }}
              >
                <span>= IMPORTED DELIVERED</span>
                <span className="tabular-nums">{fmtINRPerT(parity?.import?.total_delivered_inr_per_t ?? 55732)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Highlight Comparison */}
        <div
          style={{
            marginTop: '16px',
            padding: '14px 18px',
            background: isImportCheaper ? '#faf6ee' : '#f0f7ec',
            border: `1px solid ${isImportCheaper ? '#edd8b4' : '#c8e0b4'}`,
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', color: '#555d4e', fontWeight: 600 }}>PARITY SUMMARY</div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#1f241a' }}>
              Domestic Delivered: <strong>{fmtINRPerT(parity?.domestic?.total_delivered_inr_per_t ?? 5369)}</strong> vs Imported: <strong>{fmtINRPerT(parity?.import?.total_delivered_inr_per_t ?? 55732)}</strong>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', color: '#555d4e', fontWeight: 600 }}>NET ARBITRAGE DIFFERENCE</div>
            <div style={{ fontSize: '20px', fontWeight: 700, color: isImportCheaper ? '#8b5c20' : '#3c6b2f' }}>
              {fmtINRPerT(Math.abs(parity?.parity_gap_inr_per_t ?? 363))} / t {isImportCheaper ? 'Import Advantage' : 'Domestic Advantage'}
            </div>
          </div>
        </div>
      </Card>

      {/* ─── 12-WEEK SCHEDULE TABLE ────────────────────────── */}
      <Card
        title="Committed Purchase Schedule by Route & Week"
        eyebrow="MILP OPTIMAL SCHEDULE · 12-WEEK HORIZON"
        intro={`Dynamic optimization respects ${settings?.dom_lot_size_t ?? 25}t domestic lot sizes, ${settings?.imp_lot_size_t ?? 100}t import clusters, and silo storage boundaries.`}
        badge={
          <span className="badge badge-green">
            {buyPlan?.solver_status === 'optimal' ? 'PuLP / CBC Solver Optimal' : 'Active Model'}
          </span>
        }
      >
        {planLines.length > 0 ? (
          <div className="table-scroll">
            <table className="schedule-table">
              <thead>
                <tr>
                  <th>WEEK</th>
                  <th>DECISION DATE</th>
                  <th>SOURCING ROUTE</th>
                  <th>LOTS</th>
                  <th>COMMITTED (T)</th>
                  <th>UNIT COST (INR/T)</th>
                  <th>TOTAL EXPENDITURE</th>
                </tr>
              </thead>
              <tbody>
                {planLines.map((row, idx) => (
                  <tr key={idx}>
                    <td>
                      <strong>Week {row.week_index}</strong>
                    </td>
                    <td>{row.week_start || '—'}</td>
                    <td>
                      <span
                        className={`badge ${
                          row.route === 'domestic' ? 'badge-amber' : 'badge-green'
                        }`}
                      >
                        {(row.route || 'domestic').toUpperCase()}
                      </span>
                    </td>
                    <td className="tabular-nums">{row.lots}</td>
                    <td className="tabular-nums" style={{ fontWeight: 600 }}>
                      {row.quantity_t != null ? `${row.quantity_t.toLocaleString()} t` : '0 t'}
                    </td>
                    <td className="tabular-nums">
                      {row.unit_cost_p50 != null ? fmtINRPerT(row.unit_cost_p50) : '—'}
                    </td>
                    <td className="tabular-nums" style={{ fontWeight: 600 }}>
                      {row.total_cost_p50 != null ? fmtINR(row.total_cost_p50) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No Schedule Available"
            description="The current plan does not contain a committed purchase schedule."
          />
        )}
      </Card>
    </div>
  );
}
