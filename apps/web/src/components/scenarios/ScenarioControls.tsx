'use client';

import React from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface ScenarioControlsProps {
  domShock: number;
  setDomShock: (v: number) => void;
  cbotShock: number;
  setCbotShock: (v: number) => void;
  usdShock: number;
  setUsdShock: (v: number) => void;
  crushShock: number;
  setCrushShock: (v: number) => void;
  impLeadWeeks: number;
  setImpLeadWeeks: (v: number) => void;
  freightShock?: number;
  setFreightShock?: (v: number) => void;
  dutyPct?: number;
  setDutyPct?: (v: number) => void;
  storageCostShock?: number;
  setStorageCostShock?: (v: number) => void;
  supplierDelayWeeks?: number;
  setSupplierDelayWeeks?: (v: number) => void;
  running: boolean;
  onReset: () => void;
  onRun: () => void;
}

export function ScenarioControls({
  domShock,
  setDomShock,
  cbotShock,
  setCbotShock,
  usdShock,
  setUsdShock,
  crushShock,
  setCrushShock,
  impLeadWeeks,
  setImpLeadWeeks,
  freightShock = 0,
  setFreightShock,
  dutyPct = 45,
  setDutyPct,
  storageCostShock = 0,
  setStorageCostShock,
  supplierDelayWeeks = 0,
  setSupplierDelayWeeks,
  running,
  onReset,
  onRun,
}: ScenarioControlsProps) {
  return (
    <Card
      title="What-If Operational Stress Testing"
      eyebrow="MATHEMATICAL MILP SIMULATOR · REAL-TIME SENSITIVITY"
      intro="Adjust key commercial drivers to stress test the procurement portfolio. Charts and landed cost parity recalculate in real-time."
      actions={
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button variant="secondary" size="sm" onClick={onReset} icon={RotateCcw}>
            Reset
          </Button>
          <Button
            variant="primary"
            size="sm"
            loading={running}
            onClick={onRun}
            icon={Play}
          >
            {running ? 'Solving MILP…' : 'Run Simulation'}
          </Button>
        </div>
      }
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          margin: '16px 0 6px',
        }}
      >
        {/* 1. Exchange Rate */}
        <div className="form-group" style={{ background: '#fafbf8', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e7e9df' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <label className="form-label" style={{ margin: 0 }}>EXCHANGE RATE (USD/INR)</label>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#3c5c2f' }}>{usdShock > 0 ? `+${usdShock}%` : `${usdShock}%`}</span>
          </div>
          <input
            type="range"
            min="-15"
            max="25"
            step="1"
            value={usdShock}
            onChange={(e) => setUsdShock(Number(e.target.value))}
            style={{ width: '100%', accentColor: '#4f6b3e' }}
          />
          <span className="form-hint">Baseline ₹84.20 → ₹{(84.2 * (1 + usdShock / 100)).toFixed(2)}</span>
        </div>

        {/* 2. Demand */}
        <div className="form-group" style={{ background: '#fafbf8', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e7e9df' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <label className="form-label" style={{ margin: 0 }}>PLANT CRUSH DEMAND</label>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#3c5c2f' }}>{crushShock > 0 ? `+${crushShock}%` : `${crushShock}%`}</span>
          </div>
          <input
            type="range"
            min="-30"
            max="40"
            step="1"
            value={crushShock}
            onChange={(e) => setCrushShock(Number(e.target.value))}
            style={{ width: '100%', accentColor: '#4f6b3e' }}
          />
          <span className="form-hint">Crush rate: {Math.round(650 * (1 + crushShock / 100))} t / week</span>
        </div>

        {/* 3. Freight */}
        <div className="form-group" style={{ background: '#fafbf8', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e7e9df' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <label className="form-label" style={{ margin: 0 }}>OCEAN FREIGHT</label>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#8b5c20' }}>{freightShock > 0 ? `+${freightShock}%` : `${freightShock}%`}</span>
          </div>
          <input
            type="range"
            min="-30"
            max="50"
            step="5"
            value={freightShock}
            onChange={(e) => setFreightShock?.(Number(e.target.value))}
            style={{ width: '100%', accentColor: '#8b5c20' }}
          />
          <span className="form-hint">Freight: ${(54 * (1 + freightShock / 100)).toFixed(0)} / t</span>
        </div>

        {/* 4. Duty */}
        <div className="form-group" style={{ background: '#fafbf8', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e7e9df' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <label className="form-label" style={{ margin: 0 }}>CUSTOMS IMPORT DUTY</label>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#a54c39' }}>{dutyPct}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="60"
            step="5"
            value={dutyPct}
            onChange={(e) => setDutyPct?.(Number(e.target.value))}
            style={{ width: '100%', accentColor: '#a54c39' }}
          />
          <span className="form-hint">Statutory BCD + Agri Cess</span>
        </div>

        {/* 5. Storage Cost */}
        <div className="form-group" style={{ background: '#fafbf8', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e7e9df' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <label className="form-label" style={{ margin: 0 }}>STORAGE & HOLDING COST</label>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#555d4e' }}>{storageCostShock > 0 ? `+${storageCostShock}%` : `${storageCostShock}%`}</span>
          </div>
          <input
            type="range"
            min="-20"
            max="40"
            step="5"
            value={storageCostShock}
            onChange={(e) => setStorageCostShock?.(Number(e.target.value))}
            style={{ width: '100%', accentColor: '#555d4e' }}
          />
          <span className="form-hint">Silo holding & demurrage rate</span>
        </div>

        {/* 6. Supplier Delay */}
        <div className="form-group" style={{ background: '#fafbf8', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e7e9df' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <label className="form-label" style={{ margin: 0 }}>SUPPLIER DELAY / LEAD TIME</label>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#3c5c2f' }}>+{supplierDelayWeeks} wks</span>
          </div>
          <input
            type="range"
            min="0"
            max="6"
            step="1"
            value={supplierDelayWeeks}
            onChange={(e) => {
              setSupplierDelayWeeks?.(Number(e.target.value));
              setImpLeadWeeks(5 + Number(e.target.value));
            }}
            style={{ width: '100%', accentColor: '#3c5c2f' }}
          />
          <span className="form-hint">Total Lead Time: {5 + supplierDelayWeeks} weeks</span>
        </div>
      </div>
    </Card>
  );
}
