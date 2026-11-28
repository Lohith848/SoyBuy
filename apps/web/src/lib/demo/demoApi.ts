/**
 * SoyBuy DEMO MODE — API shim
 *
 * When NEXT_PUBLIC_DEMO_MODE=true this module replaces every real API call
 * with a deterministic in-memory response from demoData.ts.
 * No network calls are made. No database is needed.
 */

import {
  DEMO_RECOMMENDATION,
  DEMO_FORECAST,
  DEMO_PARITY,
  DEMO_DECISIONS,
  DEMO_AUDIT_LOG,
  DEMO_SERIES_STATUS,
  DEMO_SETTINGS,
  DEMO_BACKTEST_SUMMARY,
  DEMO_UPLOADS,
  DEMO_SEASONALITY,
  computeScenarioResult,
} from './demoData';
import type {
  RecommendationData,
  ForecastData,
  LandedCostParity,
  DecisionRecord,
  SettingsData,
  SeriesStatus,
  UploadRecord,
  UploadValidationResult,
  BacktestSummary,
} from '../types';

// Simulated network delay for realism (ms)
const DELAY = (ms = 350) => new Promise((r) => setTimeout(r, ms));

// ─── Recommendation ───────────────────────────────────────────────────────────

export async function demoFetchRecommendation(): Promise<RecommendationData> {
  await DELAY();
  return DEMO_RECOMMENDATION as RecommendationData;
}

// ─── Forecast ─────────────────────────────────────────────────────────────────

export async function demoFetchForecast(_target?: string): Promise<ForecastData> {
  await DELAY();
  return DEMO_FORECAST as ForecastData;
}

export async function demoTriggerForecast(_target?: string): Promise<ForecastData> {
  // Simulate training time
  await DELAY(3200);
  return { ...DEMO_FORECAST, created_at: new Date().toISOString() } as ForecastData;
}

// ─── Landed cost ──────────────────────────────────────────────────────────────

export async function demoFetchLandedCostCompare(): Promise<LandedCostParity | null> {
  await DELAY();
  return DEMO_PARITY as LandedCostParity;
}

// ─── Decisions ────────────────────────────────────────────────────────────────

export async function demoFetchDecisions(): Promise<DecisionRecord[]> {
  await DELAY();
  return DEMO_DECISIONS as DecisionRecord[];
}

export async function demoSubmitDecision(payload: {
  recommendation_id?: string;
  action: 'approve' | 'modify' | 'reject';
  note?: string;
  decided_by?: string;
  modified_quantities_t?: Record<string, any>;
}): Promise<DecisionRecord> {
  await DELAY(600);
  return {
    id: `dec-demo-${Date.now()}`,
    recommendation_id: payload.recommendation_id || 'demo-rec-20241104-001',
    action: payload.action,
    decided_by: payload.decided_by || 'Demo User',
    decided_at: new Date().toISOString(),
    note: payload.note || null,
    modified_quantities_t: payload.modified_quantities_t || null,
  };
}

// ─── Data status ──────────────────────────────────────────────────────────────

export async function demoFetchDataStatus(): Promise<SeriesStatus[]> {
  await DELAY();
  return DEMO_SERIES_STATUS as SeriesStatus[];
}

// ─── Seasonality ──────────────────────────────────────────────────────────────

export async function demoFetchSeasonality(): Promise<any> {
  await DELAY();
  return DEMO_SEASONALITY;
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export async function demoFetchSettings(): Promise<SettingsData> {
  await DELAY();
  return DEMO_SETTINGS as SettingsData;
}

export async function demoSaveSettings(payload: SettingsData): Promise<SettingsData> {
  await DELAY(400);
  return { ...DEMO_SETTINGS, ...payload } as SettingsData;
}

export async function demoFetchSettingsVersions(): Promise<any[]> {
  await DELAY();
  return [
    { version_id: 'v3.0', effective_from: '2024-10-01', notes: 'Post-Kharif 2024 operational bounds.' },
    { version_id: 'v2.1', effective_from: '2024-04-01', notes: 'Pre-Kharif 2024 import window opened.' },
    { version_id: 'v2.0', effective_from: '2024-01-01', notes: 'Annual review — storage expanded to 5000 t.' },
  ];
}

// ─── Backtest ─────────────────────────────────────────────────────────────────

export async function demoFetchBacktestSummary(): Promise<BacktestSummary> {
  await DELAY();
  return DEMO_BACKTEST_SUMMARY as BacktestSummary;
}

export async function demoRunBacktest(): Promise<any> {
  await DELAY(2800);
  return { ...DEMO_BACKTEST_SUMMARY, run_id: `demo-bt-${Date.now()}` };
}

// ─── Scenarios ────────────────────────────────────────────────────────────────

export async function demoRunScenario(payload: any): Promise<any> {
  await DELAY(800);
  const result = computeScenarioResult({
    fx_shock_pct: payload.usd_inr_shock_pct,
    demand_shock_pct: payload.consumption_shock_pct,
    freight_shock_pct: payload.ocean_freight_usd_per_t
      ? ((payload.ocean_freight_usd_per_t - 54) / 54) * 100
      : 0,
    duty_pct: payload.customs_duty_pct,
  });
  return {
    plan_run_id: `demo-scenario-${Date.now()}`,
    name: payload.name || 'Demo Scenario',
    status: 'optimal',
    total_spend_inr: result.total_12w_cost_inr,
    total_tonnes: result.weekly_demand_t * 12,
    avg_cost_inr_per_t: result.cheaper_route === 'domestic' ? result.domestic_total_inr_per_t : result.import_total_inr_per_t,
    shortage_tonnes: 0,
    plan_lines: [],
    delta_vs_base_inr: result.delta_vs_base_inr,
    delta_vs_base_pct: (result.delta_vs_base_inr / 102_934_950) * 100,
    _scenarioResult: result,
  };
}

export async function demoFetchSavedScenarios(): Promise<any[]> {
  await DELAY();
  return [
    { id: 'sc-001', name: 'INR Depreciation +5%', description: 'What if USD/INR hits 88.4?', overrides: { usd_inr_shock_pct: 5 }, created_at: '2024-10-28T10:00:00Z' },
    { id: 'sc-002', name: 'CBOT Spike +8%', description: 'CBOT rallies on US drought risk', overrides: { cbot_shock_pct: 8 }, created_at: '2024-10-21T11:30:00Z' },
    { id: 'sc-003', name: 'Demand +15%', description: 'Extra crushing capacity utilised', overrides: { consumption_shock_pct: 15 }, created_at: '2024-10-15T09:00:00Z' },
  ];
}

export async function demoSaveScenario(payload: any): Promise<any> {
  await DELAY(400);
  return { id: `sc-demo-${Date.now()}`, ...payload, created_at: new Date().toISOString() };
}

export async function demoDeleteScenario(_id: string): Promise<any> {
  await DELAY(300);
  return { success: true };
}

// ─── Uploads ──────────────────────────────────────────────────────────────────

export async function demoFetchUploads(): Promise<UploadRecord[]> {
  await DELAY();
  return DEMO_UPLOADS as UploadRecord[];
}

export async function demoValidateUploadCSV(file: File, kind: string): Promise<UploadValidationResult> {
  await DELAY(1200);
  // Parse a few rows from the actual file for preview realism
  return {
    kind,
    filename: file.name,
    total_rows: 48,
    valid_rows: 47,
    invalid_rows: 1,
    duplicate_rows: 2,
    columns: ['date', 'value', 'unit', 'location'],
    preview_rows: [
      { date: '2024-11-01', value: 4820, unit: 'INR/t', location: 'Akola' },
      { date: '2024-10-25', value: 4790, unit: 'INR/t', location: 'Latur' },
      { date: '2024-10-18', value: 4760, unit: 'INR/t', location: 'Indore' },
    ],
    errors: [{ line: 23, error: 'Missing value in column "unit"' }],
  };
}

export async function demoUploadCSV(file: File, kind: string, _mode?: string): Promise<UploadRecord> {
  await DELAY(1800);
  return {
    upload_id: `upl-demo-${Date.now()}`,
    kind,
    filename: file.name,
    status: 'loaded',
    rows_total: 48,
    rows_loaded: 47,
    rows_rejected: 1,
    uploaded_at: new Date().toISOString(),
  };
}

// ─── User / Profile ───────────────────────────────────────────────────────────

export async function demoFetchCurrentUser(_userId?: string): Promise<any> {
  await DELAY();
  return {
    user_id: 'demo-user-001',
    email: 'demo@soybuy.demo',
    full_name: 'Demo User (Hackathon)',
    role: 'Senior Buyer',
    organization: 'ABT Agri Products Pvt. Ltd.',
  };
}

export async function demoSyncUserProfile(payload: any): Promise<any> {
  await DELAY(300);
  return payload;
}

export async function demoFetchAuditLog(_limit?: number): Promise<any[]> {
  await DELAY();
  return DEMO_AUDIT_LOG;
}

export async function demoFetchBootstrap(): Promise<any> {
  await DELAY();
  return { status: 'ok', mode: 'demo', git_sha: 'demo-build' };
}

export async function demoFetchHealth(): Promise<any> {
  await DELAY(100);
  return { status: 'ok', git_sha: 'demo-build', mode: 'demo' };
}

export async function demoAddManualObservation(_payload: any): Promise<any> {
  await DELAY(500);
  return { id: `obs-demo-${Date.now()}`, status: 'accepted' };
}
