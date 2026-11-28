'use client';

import React, { useState, useEffect, useRef } from 'react';
import { IS_DEMO_MODE } from '../../lib/demo';
import { TRAINING_STEPS, TRAINING_EPOCHS, DEMO_FORECAST } from '../../lib/demo/demoData';

interface DemoTrainingModalProps {
  open: boolean;
  onComplete: (forecast: typeof DEMO_FORECAST) => void;
  onClose: () => void;
}

/**
 * Animated training simulation modal for DEMO MODE.
 * Shows staged progress, epoch counter, and final metrics.
 */
export function DemoTrainingModal({ open, onComplete, onClose }: DemoTrainingModalProps) {
  const [stage, setStage] = useState(0);
  const [epochIdx, setEpochIdx] = useState(0);
  const [done, setDone] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open || !IS_DEMO_MODE) return;
    setStage(0);
    setEpochIdx(0);
    setDone(false);

    let s = 0;
    const advance = () => {
      s += 1;
      setStage(s);
      if (s < TRAINING_STEPS.length) {
        timerRef.current = setTimeout(advance, TRAINING_STEPS[s]?.duration_ms ?? 1000);
      } else {
        // Run epochs
        let e = 0;
        const nextEpoch = () => {
          e += 1;
          setEpochIdx(e);
          if (e < TRAINING_EPOCHS.length) {
            timerRef.current = setTimeout(nextEpoch, 120);
          } else {
            setDone(true);
          }
        };
        timerRef.current = setTimeout(nextEpoch, 120);
      }
    };

    timerRef.current = setTimeout(advance, TRAINING_STEPS[0]?.duration_ms ?? 1000);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [open]);

  if (!open || !IS_DEMO_MODE) return null;

  const currentStep = TRAINING_STEPS[Math.min(stage - 1, TRAINING_STEPS.length - 1)];
  const isEpochPhase = stage >= TRAINING_STEPS.length;
  const epoch = TRAINING_EPOCHS[Math.min(epochIdx, TRAINING_EPOCHS.length - 1)];
  const metrics = DEMO_FORECAST.metrics!;

  const pct = done
    ? 100
    : isEpochPhase
    ? Math.round(80 + (epochIdx / TRAINING_EPOCHS.length) * 20)
    : Math.round((stage / TRAINING_STEPS.length) * 80);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        background: 'rgba(10,15,10,0.72)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          background: '#181f14',
          border: '1px solid #2f3d28',
          borderRadius: 12,
          padding: '36px 44px',
          minWidth: 520,
          maxWidth: 600,
          color: '#d4e8c8',
          fontFamily: 'monospace',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ color: '#86c06c', fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', marginBottom: 6 }}>
            ⚠ DEMO MODE · SIMULATED TRAINING PIPELINE
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>
            XGBoost-Ensemble Forecast Training
          </div>
          <div style={{ fontSize: 12, color: '#6b7f61', marginTop: 4 }}>
            Target: DOM_SOY_BENCH · 156 weeks historical · 12-week horizon
          </div>
        </div>

        {/* Progress bar */}
        <div
          style={{
            background: '#1e2a18',
            borderRadius: 6,
            height: 10,
            overflow: 'hidden',
            marginBottom: 20,
            border: '1px solid #2f3d28',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${pct}%`,
              background: 'linear-gradient(90deg, #4f7a3e, #86c06c)',
              borderRadius: 6,
              transition: 'width 0.3s ease',
            }}
          />
        </div>
        <div style={{ fontSize: 11, color: '#86c06c', marginBottom: 20, textAlign: 'right' }}>
          {pct}%
        </div>

        {/* Stage log */}
        <div
          style={{
            background: '#111811',
            border: '1px solid #2a3822',
            borderRadius: 8,
            padding: '14px 16px',
            fontSize: 12,
            lineHeight: 1.8,
            minHeight: 140,
            maxHeight: 240,
            overflowY: 'auto',
          }}
        >
          {TRAINING_STEPS.slice(0, Math.max(1, stage)).map((step, i) => (
            <div key={i} style={{ color: i < stage - 1 ? '#4a6640' : '#d4e8c8' }}>
              <span style={{ color: '#86c06c' }}>{'█'.repeat(12)}</span>{' '}
              {i < stage - 1 ? '✓' : '▶'} Stage {step.stage}: {step.label}
              <div style={{ fontSize: 10, color: '#4a6640', paddingLeft: 16 }}>{step.detail}</div>
            </div>
          ))}

          {isEpochPhase && !done && epoch && (
            <div style={{ color: '#d4e8c8', marginTop: 4 }}>
              <span style={{ color: '#f59e0b' }}>▶</span> Epoch {epoch.epoch}/{TRAINING_EPOCHS.length} ·{' '}
              train_loss={epoch.train_loss} · val_loss={epoch.val_loss}
            </div>
          )}

          {done && (
            <>
              <div style={{ color: '#86c06c', marginTop: 8, fontWeight: 700 }}>
                ✓ Training Complete · All 20 epochs converged
              </div>
              <div style={{ marginTop: 8, color: '#c8e0b4' }}>
                <div>MAE : {metrics.mae.toFixed(1)} INR/t</div>
                <div>RMSE : {metrics.rmse.toFixed(1)} INR/t</div>
                <div>MAPE : {metrics.mape.toFixed(2)}%</div>
                <div>R² : {metrics.r2.toFixed(3)}</div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          {done ? (
            <button
              onClick={() => { onComplete(DEMO_FORECAST); onClose(); }}
              style={{
                background: '#4f7a3e',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                padding: '9px 22px',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'sans-serif',
              }}
            >
              View Forecast Results →
            </button>
          ) : (
            <div style={{ fontSize: 12, color: '#4a6640', fontFamily: 'sans-serif' }}>
              Training in progress…
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
