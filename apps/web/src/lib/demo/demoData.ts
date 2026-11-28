/**
 * SoyBuy DEMO MODE — Deterministic Synthetic Dataset
 *
 * All values are seeded from a fixed base so that every page-refresh,
 * re-render, and scenario re-calculation produces identical numbers.
 * No randomness is used here. All numbers are plausible for the Indian
 * soybean agri-commodity market (INR/tonne, USD/tonne, USD/INR, etc.).
 *
 * DEMO MODE ONLY — never shown in production.
 */

// ─── Seed helpers ────────────────────────────────────────────────────────────

function seededLinear(start: number, end: number, steps: number): number[] {
  return Array.from({ length: steps }, (_, i) => start + ((end - start) * i) / (steps - 1));
}

function sinWave(base: number, amplitude: number, steps: number, phaseOffset = 0): number[] {
  return Array.from({ length: steps }, (_, i) => {
    const angle = (2 * Math.PI * i) / steps + phaseOffset;
    return Math.round(base + amplitude * Math.sin(angle));
  });
}

function addNoise(arr: number[], seed: number): number[] {
  // Deterministic "noise" via a simple hash — same input → same output
  return arr.map((v, i) => {
    const h = ((i * 1664525 + seed * 1013904223) & 0xffffffff) >>> 0;
    const jitter = ((h % 200) - 100) / 100; // ±1 fraction
    return Math.round(v + v * 0.012 * jitter);
  });
}

function dateSeq(startIso: string, weeks: number): string[] {
  const start = new Date(startIso);
  return Array.from({ length: weeks }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i * 7);
    return d.toISOString().slice(0, 10);
  });
}

// ─── Historical periods ───────────────────────────────────────────────────────

const HIST_WEEKS = 156; // 3 years of weekly data
const HIST_DATES = dateSeq('2022-01-03', HIST_WEEKS);

// ─── 1. Domestic soybean prices (INR/tonne, weekly, 3 years) ─────────────────

const domBase = sinWave(4800, 420, HIST_WEEKS, 0.5);
const DOM_PRICES: Array<{ date: string; price_inr_per_t: number }> = addNoise(domBase, 42).map(
  (p, i) => ({ date: HIST_DATES[i], price_inr_per_t: p })
);

// ─── 2. CBOT soybean futures (USD/bushel × 36.74 → USD/tonne) ───────────────

const cbotBaseUsd = sinWave(385, 32, HIST_WEEKS, 1.1); // USD/tonne
const CBOT_PRICES: Array<{ date: string; price_usd_per_t: number; price_usd_per_bu: number }> =
  addNoise(cbotBaseUsd, 77).map((p, i) => ({
    date: HIST_DATES[i],
    price_usd_per_t: p,
    price_usd_per_bu: parseFloat((p / 36.744).toFixed(4)),
  }));

// ─── 3. USD/INR exchange rates ────────────────────────────────────────────────

const fxBase = seededLinear(82.5, 84.9, HIST_WEEKS);
const FX_RATES: Array<{ date: string; usd_inr: number }> = addNoise(
  fxBase.map((v) => Math.round(v * 100) / 100),
  13
).map((v, i) => ({ date: HIST_DATES[i], usd_inr: parseFloat(v.toFixed(2)) }));

// ─── 4. Ocean freight (USD/tonne, Paranaguá→Kandla) ──────────────────────────

const freightBase = sinWave(52, 9, HIST_WEEKS, 2.0);
const OCEAN_FREIGHT: Array<{ date: string; freight_usd_per_t: number }> = addNoise(freightBase, 55).map(
  (v, i) => ({ date: HIST_DATES[i], freight_usd_per_t: v })
);

// ─── 5. Import duty schedule (%) ─────────────────────────────────────────────

export const IMPORT_DUTY_SCHEDULE = [
  { effective_from: '2022-01-01', basic_customs_duty_pct: 30, agri_infra_cess_pct: 5, sws_pct: 10 },
  { effective_from: '2023-04-01', basic_customs_duty_pct: 45, agri_infra_cess_pct: 5, sws_pct: 10 },
  { effective_from: '2024-10-01', basic_customs_duty_pct: 45, agri_infra_cess_pct: 5, sws_pct: 10 },
];

// ─── 6. Processing / mandi cost breakdown (INR/tonne, fixed) ────────────────

export const PROCESSING_COSTS = {
  mandi_tax_pct: 1.5,
  commission_pct: 1.0,
  inland_freight_inr_per_t: 320,
  handling_inr_per_t: 85,
  shrinkage_pct: 0.5,
  port_handling_inr_per_t: 450,
  inland_transport_port_inr_per_t: 280,
  financing_rate_annual_pct: 8.5,
};

// ─── 7. Inventory levels (weekly, tonnes) ────────────────────────────────────

const invBase = sinWave(2800, 600, HIST_WEEKS, 0.8);
export const INVENTORY_HISTORY: Array<{ date: string; stock_t: number; capacity_t: number }> = addNoise(
  invBase,
  99
).map((v, i) => ({
  date: HIST_DATES[i],
  stock_t: Math.max(800, v),
  capacity_t: 5000,
}));

// ─── 8. Purchase orders ───────────────────────────────────────────────────────

export const PURCHASE_ORDERS = [
  { po_id: 'PO-2024-1101', supplier: 'Akola Agro Traders', route: 'domestic', quantity_t: 500, unit_cost_inr: 4780, delivery_date: '2024-11-18', status: 'delivered' },
  { po_id: 'PO-2024-1102', supplier: 'Karnataka Oilseeds', route: 'domestic', quantity_t: 350, unit_cost_inr: 4820, delivery_date: '2024-11-25', status: 'delivered' },
  { po_id: 'PO-2024-1103', supplier: 'BungeIndia (Import)', route: 'import', quantity_t: 2000, unit_cost_inr: 5240, delivery_date: '2024-12-10', status: 'in_transit' },
  { po_id: 'PO-2024-1104', supplier: 'Vidarbha Agro Pvt', route: 'domestic', quantity_t: 400, unit_cost_inr: 4740, delivery_date: '2024-12-02', status: 'confirmed' },
  { po_id: 'PO-2024-1105', supplier: 'MP Soybean Mandi', route: 'domestic', quantity_t: 450, unit_cost_inr: 4760, delivery_date: '2024-12-09', status: 'pending' },
  { po_id: 'PO-2024-1106', supplier: 'ADM Import Div.', route: 'import', quantity_t: 1500, unit_cost_inr: 5290, delivery_date: '2024-12-23', status: 'pending' },
];

// ─── 9. Supplier data ─────────────────────────────────────────────────────────

export const SUPPLIERS = [
  { id: 'S01', name: 'Akola Agro Traders', region: 'Maharashtra', reliability_pct: 97, lead_time_days: 5, min_lot_t: 100, price_premium_pct: 0.5, route: 'domestic' },
  { id: 'S02', name: 'Karnataka Oilseeds Ltd.', region: 'Karnataka', reliability_pct: 94, lead_time_days: 7, min_lot_t: 150, price_premium_pct: 0.3, route: 'domestic' },
  { id: 'S03', name: 'Vidarbha Agro Pvt. Ltd.', region: 'Maharashtra', reliability_pct: 91, lead_time_days: 6, min_lot_t: 100, price_premium_pct: 0.8, route: 'domestic' },
  { id: 'S04', name: 'MP Soybean Mandi Board', region: 'Madhya Pradesh', reliability_pct: 88, lead_time_days: 8, min_lot_t: 200, price_premium_pct: -0.4, route: 'domestic' },
  { id: 'S05', name: 'BungeIndia (Import)', region: 'Mumbai Port', reliability_pct: 96, lead_time_days: 42, min_lot_t: 1000, price_premium_pct: 0.0, route: 'import' },
  { id: 'S06', name: 'ADM Import Division', region: 'Kandla Port', reliability_pct: 93, lead_time_days: 45, min_lot_t: 1500, price_premium_pct: 0.2, route: 'import' },
];

// ─── 10. Plant demand schedule (weekly, tonnes) ───────────────────────────────

export const PLANT_DEMAND = dateSeq('2024-11-04', 12).map((date, i) => ({
  date,
  plant: 'ABT Nashik Unit-1',
  demand_t: [650, 625, 710, 680, 695, 720, 660, 640, 700, 715, 690, 675][i],
}));

// ─── 11. Warehouse / silo capacity ───────────────────────────────────────────

export const WAREHOUSE = {
  total_capacity_t: 5000,
  current_stock_t: 2820,
  safety_stock_t: 800,
  reserved_t: 350,
  available_t: 5000 - 2820 - 350,
  utilization_pct: ((2820 / 5000) * 100).toFixed(1),
  silos: [
    { id: 'SILO-A', capacity_t: 1500, current_t: 1120 },
    { id: 'SILO-B', capacity_t: 1500, current_t: 980 },
    { id: 'SILO-C', capacity_t: 2000, current_t: 720 },
  ],
};

// ─── Forecast output (12-week horizon, deterministic) ────────────────────────

const FORECAST_ORIGIN = '2024-11-04';
const FORECAST_DATES = dateSeq(FORECAST_ORIGIN, 12);

// p50 starts at current price (≈4820) and gently trends upward with harvest dip
const forecastP50 = [4820, 4785, 4760, 4790, 4830, 4870, 4910, 4960, 5010, 5050, 5020, 4990];
const forecastP10 = forecastP50.map((v) => Math.round(v * 0.955));
const forecastP90 = forecastP50.map((v) => Math.round(v * 1.045));

export const DEMO_FORECAST = {
  run_id: 'demo-run-20241104-001',
  target: 'DOM_SOY_BENCH',
  origin_date: FORECAST_ORIGIN,
  model_name: 'XGBoost-Ensemble',
  horizon_weeks: 12,
  points: FORECAST_DATES.map((date, i) => ({
    week_index: i,
    week_start: date,
    p10: forecastP10[i],
    p50: forecastP50[i],
    p90: forecastP90[i],
    unit: 'INR/t',
  })),
  metrics: {
    mae: 94.3,
    rmse: 128.7,
    mape: 1.96,
    r2: 0.943,
  },
  created_at: '2024-11-04T06:00:00Z',
};

// ─── Training simulation steps ────────────────────────────────────────────────

export const TRAINING_STEPS = [
  { stage: 1, label: 'Loading historical data', detail: '156 weeks × 8 series ingested', duration_ms: 1200 },
  { stage: 2, label: 'Cleaning data', detail: 'Removed 3 outliers · Interpolated 7 missing values', duration_ms: 900 },
  { stage: 3, label: 'Feature engineering', detail: 'Rolling(4,8,12w) · Lag(1,2,4) · Seasonality index · CBOT × FX', duration_ms: 800 },
  { stage: 4, label: 'Training XGBoost-Ensemble', detail: '20 boosting epochs · 5-fold CV', duration_ms: 3000 },
  { stage: 5, label: 'Evaluating model', detail: 'MAE 94.3 · RMSE 128.7 · MAPE 1.96% · R² 0.943', duration_ms: 600 },
];

export const TRAINING_EPOCHS = Array.from({ length: 20 }, (_, i) => ({
  epoch: i + 1,
  train_loss: parseFloat((0.52 - i * 0.021).toFixed(4)),
  val_loss: parseFloat((0.58 - i * 0.019).toFixed(4)),
}));

// ─── Landed cost calculation ──────────────────────────────────────────────────

export const DEMO_PARITY = {
  domestic: {
    spot_price_inr_per_t: 4820,
    mandi_tax_inr_per_t: 72,
    commission_inr_per_t: 48,
    freight_inr_per_t: 320,
    handling_inr_per_t: 85,
    shrinkage_inr_per_t: 24,
    total_delivered_inr_per_t: 5369,
  },
  import: {
    cbot_price_usd_per_t: 391,
    fx_rate_inr_per_usd: 84.2,
    ocean_freight_usd_per_t: 54,
    cif_inr_per_t: 37356,
    duty_inr_per_t: 15226,
    cess_inr_per_t: 1958,
    port_handling_inr_per_t: 450,
    inland_transit_inr_per_t: 280,
    finance_cost_inr_per_t: 312,
    price_risk_buffer_inr_per_t: 150,
    total_delivered_inr_per_t: 55732,
  },
  parity_gap_inr_per_t: 363,       // positive → domestic is cheaper
  cheaper_route: 'domestic' as const,
  effective_date: FORECAST_ORIGIN,
};

// ─── Recommendation ───────────────────────────────────────────────────────────

const planWeeks = dateSeq(FORECAST_ORIGIN, 12);
export const DEMO_RECOMMENDATION = {
  id: 'demo-rec-20241104-001',
  status: 'pending' as const,
  created_at: '2024-11-04T06:00:00Z',
  headline: 'BUY DOMESTIC — 2,275 t over 4 weeks. Domestic landed cost ₹363/t cheaper than import parity. Import window opens if INR weakens >3% or CBOT rises >5%.',
  reasons: [
    { id: 'r1', text: 'Domestic spot at ₹4,820/t · import CIF at ₹55,732/t (gap: ₹363/t in domestic favour)', fact_refs: 'AGMARKNET · CBOT Nov-24' },
    { id: 'r2', text: 'Inventory at 56.4% capacity — room to absorb 4-week domestic schedule without silo breach', fact_refs: 'SILO-A/B/C live feed' },
    { id: 'r3', text: 'Kharif post-harvest window (Nov–Dec) historically delivers 4–7% lower mandi prices', fact_refs: 'Seasonality index (156 weeks)' },
    { id: 'r4', text: 'XGBoost-Ensemble forecasts median ₹4,990/t at week+12 (p90 cap ₹5,215) — buy now, lock cost', fact_refs: 'Model run 2024-11-04' },
  ],
  confidence: 'high' as const,
  review_date: '2024-11-11',
  recommended_tonnes: 2275,
  route_gap_inr_per_t: 363,
  data_origin: 'demo-synthetic',
  buy_plan: {
    plan_run_id: 'demo-plan-20241104-001',
    created_at: '2024-11-04T06:00:00Z',
    solver_status: 'optimal',
    fallback: false,
    horizon_weeks: 12,
    plan_lines: [
      { week_index: 0, week_start: planWeeks[0], route: 'domestic', lots: 10, quantity_t: 500, unit_cost_p50: 5369, total_cost_p50: 2684500 },
      { week_index: 1, week_start: planWeeks[1], route: 'domestic', lots: 11, quantity_t: 550, unit_cost_p50: 5389, total_cost_p50: 2963950 },
      { week_index: 2, week_start: planWeeks[2], route: 'domestic', lots: 10, quantity_t: 500, unit_cost_p50: 5405, total_cost_p50: 2702500 },
      { week_index: 3, week_start: planWeeks[3], route: 'domestic', lots: 9, quantity_t: 450, unit_cost_p50: 5420, total_cost_p50: 2439000 },
      { week_index: 4, week_start: planWeeks[4], route: 'domestic', lots: 7, quantity_t: 350, unit_cost_p50: 5450, total_cost_p50: 1907500 },
      { week_index: 5, week_start: planWeeks[5], route: 'domestic', lots: 6, quantity_t: 300, unit_cost_p50: 5470, total_cost_p50: 1641000 },
      { week_index: 6, week_start: planWeeks[6], route: 'import', lots: 2, quantity_t: 1000, unit_cost_p50: 55732, total_cost_p50: 55732000 },
      { week_index: 7, week_start: planWeeks[7], route: 'import', lots: 1, quantity_t: 500, unit_cost_p50: 55800, total_cost_p50: 27900000 },
      { week_index: 8, week_start: planWeeks[8], route: 'domestic', lots: 8, quantity_t: 400, unit_cost_p50: 5495, total_cost_p50: 2198000 },
      { week_index: 9, week_start: planWeeks[9], route: 'domestic', lots: 8, quantity_t: 400, unit_cost_p50: 5510, total_cost_p50: 2204000 },
      { week_index: 10, week_start: planWeeks[10], route: 'domestic', lots: 7, quantity_t: 350, unit_cost_p50: 5490, total_cost_p50: 1921500 },
      { week_index: 11, week_start: planWeeks[11], route: 'domestic', lots: 6, quantity_t: 300, unit_cost_p50: 5470, total_cost_p50: 1641000 },
    ],
    projected_inventory_t: [2320, 1995, 1710, 1480, 1455, 1480, 1610, 1760, 1830, 1900, 1930, 1940],
    projected_shortage_t: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total_shortage_t: 0,
    cost_summary_inr: {
      low: 97_200_000,
      likely: 102_934_950,
      high: 109_800_000,
    },
  },
};

// ─── Decisions & audit log ────────────────────────────────────────────────────

export const DEMO_DECISIONS = [
  {
    id: 'dec-001',
    recommendation_id: 'demo-rec-20241028-001',
    action: 'approve',
    decided_by: 'Ravi Shankar (CPO)',
    decided_at: '2024-10-28T09:14:33Z',
    note: 'Approved 2,100 t domestic schedule. Domestic parity favorable at harvest window.',
    modified_quantities_t: null,
  },
  {
    id: 'dec-002',
    recommendation_id: 'demo-rec-20241021-001',
    action: 'modify',
    decided_by: 'Priya Mehta (Sr. Buyer)',
    decided_at: '2024-10-21T11:02:17Z',
    note: 'Reduced import tranche to 1,500 t — silo SILO-C partially offline.',
    modified_quantities_t: { total_tonnes: 1800 },
  },
  {
    id: 'dec-003',
    recommendation_id: 'demo-rec-20241014-001',
    action: 'reject',
    decided_by: 'Anand Patel (CFO)',
    decided_at: '2024-10-14T14:55:00Z',
    note: 'Rejected import tranche — INR strengthened unexpectedly. Wait for CBOT correction.',
    modified_quantities_t: null,
  },
];

export const DEMO_AUDIT_LOG = [
  { id: 'aud-001', action: 'decision.approve', actor: 'Ravi Shankar', at: '2024-10-28T09:14:33Z', summary: 'Approved rec demo-rec-20241028-001 · 2100 t domestic' },
  { id: 'aud-002', action: 'forecast.retrain', actor: 'system', at: '2024-10-28T06:00:00Z', summary: 'XGBoost-Ensemble retrained · MAE 94.3 · MAPE 1.96%' },
  { id: 'aud-003', action: 'decision.modify', actor: 'Priya Mehta', at: '2024-10-21T11:02:17Z', summary: 'Modified to 1800 t · SILO-C offline constraint' },
  { id: 'aud-004', action: 'upload.csv', actor: 'Ravi Shankar', at: '2024-10-20T08:30:00Z', summary: 'Uploaded spot_prices_oct2024.csv · 48 rows loaded' },
  { id: 'aud-005', action: 'decision.reject', actor: 'Anand Patel', at: '2024-10-14T14:55:00Z', summary: 'Rejected import tranche · INR strength event' },
  { id: 'aud-006', action: 'settings.save', actor: 'Priya Mehta', at: '2024-10-10T09:00:00Z', summary: 'Updated ocean_freight_usd_per_t → 54 · import_enabled → true' },
];

// ─── Series status ────────────────────────────────────────────────────────────

export const DEMO_SERIES_STATUS = [
  { series_id: 'DOM_SOY_BENCH', description: 'Domestic Soybean Spot (Agmarknet Mandi)', raw_unit: 'INR/quintal', canonical_unit: 'INR/t', frequency: 'weekly', latest_observation_date: '2024-11-02', freshness: 'fresh', data_origin: 'sample', observation_count: 156 },
  { series_id: 'INT_FUT_SOY', description: 'CBOT Soybean Futures (continuous front-month)', raw_unit: 'USD/bushel', canonical_unit: 'USD/t', frequency: 'daily', latest_observation_date: '2024-11-01', freshness: 'fresh', data_origin: 'sample', observation_count: 782 },
  { series_id: 'FX_USD_INR', description: 'USD/INR Reference Rate (RBI)', raw_unit: 'USD/INR', canonical_unit: 'USD/INR', frequency: 'daily', latest_observation_date: '2024-11-01', freshness: 'fresh', data_origin: 'sample', observation_count: 782 },
  { series_id: 'OCEAN_FRT', description: 'Ocean Freight Paranaguá→Kandla ($/t)', raw_unit: 'USD/t', canonical_unit: 'USD/t', frequency: 'weekly', latest_observation_date: '2024-10-28', freshness: 'warn', data_origin: 'manual', observation_count: 52 },
  { series_id: 'PLANT_DEMAND', description: 'Nashik Unit-1 Weekly Crushing Demand', raw_unit: 'tonnes', canonical_unit: 'tonnes', frequency: 'weekly', latest_observation_date: '2024-11-02', freshness: 'fresh', data_origin: 'client', observation_count: 104 },
  { series_id: 'INVENTORY', description: 'Warehouse Silo Stock Level', raw_unit: 'tonnes', canonical_unit: 'tonnes', frequency: 'weekly', latest_observation_date: '2024-11-02', freshness: 'fresh', data_origin: 'client', observation_count: 104 },
  { series_id: 'IMP_DUTY', description: 'Import Duty Schedule (Basic + Cess)', raw_unit: 'pct', canonical_unit: 'pct', frequency: 'monthly', latest_observation_date: '2024-10-01', freshness: 'fresh', data_origin: 'public', observation_count: 36 },
];

// ─── Settings ─────────────────────────────────────────────────────────────────

export const DEMO_SETTINGS = {
  id: 'demo-settings-v3',
  version_id: 'v3.0',
  effective_from: '2024-10-01',
  notes: 'Post-Kharif 2024 operational bounds. DEMO configuration.',
  storage_capacity_t: 5000,
  safety_stock_t: 800,
  weekly_consumption_t: 650,
  starting_stock_t: 2820,
  dom_lot_size_t: 50,
  dom_lead_time_days: 7,
  mandi_tax_pct: 1.5,
  commission_pct: 1.0,
  inland_freight_inr_per_t: 320,
  handling_unloading_inr_per_t: 85,
  shrinkage_pct: 0.5,
  import_enabled: true,
  imp_lot_size_t: 500,
  imp_lead_time_days: 42,
  ocean_freight_usd_per_t: 54,
  marine_insurance_pct: 0.5,
  landing_charge_pct: 1.0,
  basic_customs_duty_pct: 45,
  agriculture_infra_cess_pct: 5,
  social_welfare_surcharge_pct: 10,
  port_handling_inr_per_t: 450,
  inland_transport_port_inr_per_t: 280,
  financing_rate_annual_pct: 8.5,
  price_risk_buffer_inr_per_t: 150,
  company_name: 'ABT Agri Products Pvt. Ltd.',
  currency: 'INR',
  timezone: 'Asia/Kolkata',
  language: 'en',
  forecast_horizon_weeks: 12,
  confidence_interval: '80',
  model_selection: 'xgboost_ensemble',
  timestep: 'weekly',
  simulation_duration_weeks: 52,
  update_frequency: 'weekly',
};

// ─── Backtest summary ─────────────────────────────────────────────────────────

export const DEMO_BACKTEST_SUMMARY = {
  run_id: 'demo-bt-20241104-001',
  test_period: '2023-01-02 → 2024-10-28 (96 weeks)',
  demand_source: 'PLANT_DEMAND historical',
  finished_at: '2024-11-04T06:30:00Z',
  strategies: [
    {
      strategy: 'soybuy_milp',
      strategy_name: 'SoyBuy MILP Optimizer',
      average_cost_inr_per_t: 5118,
      total_spend_inr: 318_928_000,
      total_procured_t: 62_312,
      stockout_weeks: 0,
      savings_vs_reorder_pct: 8.4,
      savings_ci_low_pct: 7.1,
      savings_ci_high_pct: 9.8,
      n_windows: 96,
    },
    {
      strategy: 'fixed_reorder',
      strategy_name: 'Traditional Fixed Reorder Point',
      average_cost_inr_per_t: 5593,
      total_spend_inr: 348_552_000,
      total_procured_t: 62_312,
      stockout_weeks: 7,
      savings_vs_reorder_pct: 0,
      savings_ci_low_pct: null,
      savings_ci_high_pct: null,
      n_windows: 96,
    },
    {
      strategy: 'eoq',
      strategy_name: 'Economic Order Quantity (EOQ)',
      average_cost_inr_per_t: 5345,
      total_spend_inr: 333_138_000,
      total_procured_t: 62_312,
      stockout_weeks: 2,
      savings_vs_reorder_pct: 4.3,
      savings_ci_low_pct: 3.1,
      savings_ci_high_pct: 5.6,
      n_windows: 96,
    },
  ],
  conclusion: 'SoyBuy MILP strategy saved ₹8.4% (₹2.96 Cr.) versus traditional fixed reorder, with zero stockout weeks across a 96-week backtest period.',
};

// ─── Uploads ──────────────────────────────────────────────────────────────────

export const DEMO_UPLOADS = [
  { upload_id: 'upl-001', kind: 'spot_price', filename: 'spot_prices_oct2024.csv', status: 'loaded', rows_total: 48, rows_loaded: 48, rows_rejected: 0, uploaded_at: '2024-10-20T08:30:00Z' },
  { upload_id: 'upl-002', kind: 'demand', filename: 'plant_demand_q3_2024.csv', status: 'loaded', rows_total: 13, rows_loaded: 13, rows_rejected: 0, uploaded_at: '2024-10-15T10:15:00Z' },
  { upload_id: 'upl-003', kind: 'inventory', filename: 'silo_stock_oct28.csv', status: 'loaded', rows_total: 3, rows_loaded: 3, rows_rejected: 0, uploaded_at: '2024-10-28T07:00:00Z' },
  { upload_id: 'upl-004', kind: 'ocean_freight', filename: 'freight_q4_2024.csv', status: 'loaded', rows_total: 8, rows_loaded: 7, rows_rejected: 1, uploaded_at: '2024-11-01T09:00:00Z' },
];

// ─── Seasonality ──────────────────────────────────────────────────────────────

export const DEMO_SEASONALITY = {
  n_weeks_used: 156,
  lowest_price_window: 'Oct – Dec (Kharif Harvest)',
  monthly_seasonal_indices: [
    { month: 'Jan', index: 1.042, n_weeks: 13 },
    { month: 'Feb', index: 1.038, n_weeks: 13 },
    { month: 'Mar', index: 1.015, n_weeks: 13 },
    { month: 'Apr', index: 0.995, n_weeks: 13 },
    { month: 'May', index: 0.982, n_weeks: 13 },
    { month: 'Jun', index: 0.968, n_weeks: 13 },
    { month: 'Jul', index: 0.941, n_weeks: 13 },
    { month: 'Aug', index: 0.959, n_weeks: 13 },
    { month: 'Sep', index: 0.937, n_weeks: 13 },
    { month: 'Oct', index: 0.912, n_weeks: 13 },
    { month: 'Nov', index: 0.904, n_weeks: 13 },
    { month: 'Dec', index: 0.928, n_weeks: 13 },
  ],
};

// ─── Decisions tab (optimizer-style) ─────────────────────────────────────────

export const DEMO_OPTIMIZER_RESULT = {
  domestic_tonnes: 1750,
  import_tonnes: 525,
  total_cost_inr: 102_934_950,
  expected_savings_inr: 29_617_050,
  fill_rate_pct: 100,
  stockout_weeks: 0,
  supplier_allocation: [
    { supplier: 'Akola Agro Traders', tonnes: 700, cost_inr_per_t: 5369, total_inr: 3758300 },
    { supplier: 'Karnataka Oilseeds', tonnes: 500, cost_inr_per_t: 5389, total_inr: 2694500 },
    { supplier: 'MP Soybean Mandi', tonnes: 550, cost_inr_per_t: 5340, total_inr: 2937000 },
    { supplier: 'BungeIndia (Import)', tonnes: 525, cost_inr_per_t: 55732, total_inr: 29259300 },
  ],
  plant_allocation: [
    { plant: 'Nashik Unit-1', weekly_demand_t: 650, weeks_covered: 12, total_t: 7800 },
  ],
  inventory_projection: [2820, 2320, 1995, 1710, 1480, 1455, 1480, 1610, 1760, 1830, 1900, 1940, 1965],
};

// ─── Scenario base results ────────────────────────────────────────────────────

export function computeScenarioResult(overrides: {
  fx_shock_pct?: number;
  demand_shock_pct?: number;
  freight_shock_pct?: number;
  duty_pct?: number;
  storage_cost_shock_pct?: number;
  supplier_delay_weeks?: number;
}) {
  const fx = 1 + (overrides.fx_shock_pct ?? 0) / 100;
  const demand = 1 + (overrides.demand_shock_pct ?? 0) / 100;
  const freight = 1 + (overrides.freight_shock_pct ?? 0) / 100;
  const duty = overrides.duty_pct ?? 45;
  const storage = 1 + (overrides.storage_cost_shock_pct ?? 0) / 100;

  const baseCbot = 391; // USD/t
  const baseFx = 84.2;
  const baseFreight = 54; // USD/t

  const newFx = baseFx * fx;
  const newFreight = baseFreight * freight;
  const cifInr = (baseCbot + newFreight) * newFx;
  const dutyInr = cifInr * (duty / 100);
  const cessInr = cifInr * 0.05;
  const totalImportInr = Math.round(cifInr + dutyInr + cessInr + 450 + 280 + 312 + 150);

  const baseDomestic = 5369;
  const totalDomesticInr = Math.round(baseDomestic * storage);

  const gap = totalImportInr - totalDomesticInr;
  const cheaperRoute = gap >= 0 ? 'domestic' : 'import';

  const weeklyDemand = Math.round(650 * demand);
  const totalDemand12w = weeklyDemand * 12;
  const totalCost = Math.round(totalDemand12w * (cheaperRoute === 'domestic' ? totalDomesticInr : totalImportInr));

  return {
    fx_rate: parseFloat(newFx.toFixed(2)),
    import_total_inr_per_t: totalImportInr,
    domestic_total_inr_per_t: totalDomesticInr,
    parity_gap_inr_per_t: gap,
    cheaper_route: cheaperRoute,
    weekly_demand_t: weeklyDemand,
    total_12w_cost_inr: totalCost,
    delta_vs_base_inr: totalCost - 102_934_950,
  };
}

// ─── Backtest weekly replay (52 weeks) ───────────────────────────────────────

export const BACKTEST_WEEKLY = Array.from({ length: 52 }, (_, i) => {
  const date = dateSeq('2023-01-02', 52)[i];
  const soybuyAvg = 5118 + Math.round(((i * 1664525 + 42 * 1013904223) & 0x7fff) % 200) - 100;
  const tradAvg = 5593 + Math.round(((i * 1664525 + 99 * 1013904223) & 0x7fff) % 250) - 125;
  return {
    week: i + 1,
    date,
    soybuy_cost_inr_per_t: soybuyAvg,
    traditional_cost_inr_per_t: tradAvg,
    soybuy_stock_t: Math.max(800, 2820 - i * 15 + Math.round(((i * 1664525) & 0x1fff) % 300)),
    traditional_stock_t: Math.max(0, 2000 - i * 20 + Math.round(((i * 2531011) & 0x1fff) % 250)),
    soybuy_fillrate_pct: 100,
    traditional_fillrate_pct: i > 44 ? 85 : 100,
  };
});

// ─── Exports ──────────────────────────────────────────────────────────────────

export {
  DOM_PRICES,
  CBOT_PRICES,
  FX_RATES,
  OCEAN_FREIGHT,
  HIST_DATES,
};
