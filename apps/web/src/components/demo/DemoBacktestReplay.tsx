'use client';

import React, { useState, useEffect, useRef } from 'react';
import { IS_DEMO_MODE } from '../../lib/demo';
import { BACKTEST_WEEKLY, DEMO_BACKTEST_SUMMARY } from '../../lib/demo/demoData';
import { fmtINRPerT } from '../../lib/format';

interface DemoBacktestReplayProps {
  onComplete?: () => void;
}

/**
 * Animated walk-forward replay for DEMO MODE.
 * Renders a week-by-week progress replay of SoyBuy vs Traditional strategy.
 */
export function DemoBacktestReplay({ onComplete }: DemoBacktestReplayProps) {
  const [playing, setPlaying] = useState(false);
  const [weekIdx, setWeekIdx] = useState(0);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (!IS_DEMO_MODE) return null;

  const startReplay = () => {
    setPlaying(true);
    setWeekIdx(0);
    setFinished(false);
    let w = 0;
    const next = () => {
      w += 1;
      setWeekIdx(w);
      if (w < BACKTEST_WEEKLY.length) {
        timerRef.current = setTimeout(next, 80);
      } else {
        setPlaying(false);
        setFinished(true);
        onComplete?.();
      }
    };
    timerRef.current = setTimeout(next, 80);
  };

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const currentWeek = BACKTEST_WEEKLY[Math.min(weekIdx, BACKTEST_WEEKLY.length - 1)];
  const soybuyStrategy = DEMO_BACKTEST_SUMMARY.strategies.find((s) => s.strategy === 'soybuy_milp');
  const tradStrategy = DEMO_BACKTEST_SUMMARY.strategies.find((s) => s.strategy === 'fixed_reorder');

  return (
    <div
      style={{
        background: '#fafbf8',
        border: '1px solid #e7e9df',
        borderRadius: 10,
        padding: '20px 24px',
        marginTop: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 10, color: '#727a6c', fontWeight: 700, letterSpacing: '0.08em' }}>
            DEMO · WALK-FORWARD REPLAY ANIMATION
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#1f241a', marginTop: 2 }}>
            {finished ? '✓ Replay Complete — 52 Weeks' : playing ? `Replaying Week ${weekIdx} / 52…` : '52-Week Historical Simulation'}
          </div>
        </div>
        <button
          onClick={startReplay}
          disabled={playing}
          style={{
            background: playing ? '#d1d5cb' : '#3c5c2f',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            padding: '8px 18px',
            fontSize: 12,
            fontWeight: 700,
            cursor: playing ? 'not-allowed' : 'pointer',
          }}
        >
          {playing ? '▶ Playing…' : finished ? '⟳ Replay Again' : '▶ Animate Replay'}
        </button>
      </div>

      {/* Progress bar */}
      <div style={{ background: '#e7e9df', borderRadius: 4, height: 6, overflow: 'hidden', marginBottom: 16 }}>
        <div
          style={{
            height: '100%',
            width: `${(weekIdx / BACKTEST_WEEKLY.length) * 100}%`,
            background: '#4f7a3e',
            transition: 'width 0.1s linear',
          }}
        />
      </div>

      {/* Week display */}
      {weekIdx > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div style={{ background: '#f0f7ec', border: '1px solid #c8e0b4', borderRadius: 8, padding: '12px 14px', textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: '#4f6b3e', fontWeight: 700, marginBottom: 4 }}>SOYBUY COST</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#1f241a' }}>{fmtINRPerT(currentWeek.soybuy_cost_inr_per_t)}</div>
            <div style={{ fontSize: 10, color: '#6b9b5a' }}>Fill Rate: {currentWeek.soybuy_fillrate_pct}%</div>
          </div>
          <div style={{ background: '#fdf6f0', border: '1px solid #f2c7a0', borderRadius: 8, padding: '12px 14px', textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: '#8b5c20', fontWeight: 700, marginBottom: 4 }}>TRADITIONAL COST</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#1f241a' }}>{fmtINRPerT(currentWeek.traditional_cost_inr_per_t)}</div>
            <div style={{ fontSize: 10, color: '#c47d3a' }}>Fill Rate: {currentWeek.traditional_fillrate_pct}%</div>
          </div>
          <div style={{ background: '#f0f7ec', border: '1px solid #c8e0b4', borderRadius: 8, padding: '12px 14px', textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: '#4f6b3e', fontWeight: 700, marginBottom: 4 }}>SAVING THIS WEEK</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#3c6b2f' }}>
              {fmtINRPerT(currentWeek.traditional_cost_inr_per_t - currentWeek.soybuy_cost_inr_per_t)}
            </div>
            <div style={{ fontSize: 10, color: '#6b9b5a' }}>Week {currentWeek.week} · {currentWeek.date}</div>
          </div>
        </div>
      )}

      {/* Final summary */}
      {finished && soybuyStrategy && tradStrategy && (
        <div
          style={{
            background: '#f0f7ec',
            border: '1px solid #b8d4a4',
            borderRadius: 8,
            padding: '14px 16px',
            fontSize: 12,
            color: '#1f241a',
          }}
        >
          <strong>Backtest Result:</strong> SoyBuy MILP saved{' '}
          <strong style={{ color: '#3c6b2f' }}>{soybuyStrategy.savings_vs_reorder_pct}%</strong> vs traditional reorder
          across 52 weeks ·{' '}
          <strong>0 stockout weeks</strong> (traditional: {tradStrategy.stockout_weeks} stockouts) ·{' '}
          Total savings ≈ <strong style={{ color: '#3c6b2f' }}>₹2.96 Cr.</strong>
        </div>
      )}
    </div>
  );
}
