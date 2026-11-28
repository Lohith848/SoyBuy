'use client';

import React, { useState } from 'react';
import { CheckCircle2, Clock, Globe, ArrowUpCircle } from 'lucide-react';
import { IS_DEMO_MODE } from '../../lib/demo';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface RecommendationCardItem {
  type: 'BUY NOW' | 'WAIT' | 'IMPORT' | 'INCREASE STOCK';
  icon: any;
  color: string;
  badgeBg: string;
  badgeColor: string;
  confidence: string;
  savings: string;
  risk: string;
  riskColor: string;
  explanation: string;
  actionLabel: string;
}

const DEMO_RECOMMENDATION_TYPES: RecommendationCardItem[] = [
  {
    type: 'BUY NOW',
    icon: CheckCircle2,
    color: '#3c6b2f',
    badgeBg: '#f0f7ec',
    badgeColor: '#3c6b2f',
    confidence: 'High (94%)',
    savings: '₹363 / t (₹8.25 Lakhs)',
    risk: 'Low',
    riskColor: '#3c6b2f',
    explanation:
      'Domestic spot at ₹4,820/t is at seasonal harvest low. Mandi arrival volumes are peaking in Maharashtra & MP. Lock in 2,275 tonnes immediately before post-harvest price rebound.',
    actionLabel: 'Execute Domestic Buy Plan',
  },
  {
    type: 'WAIT',
    icon: Clock,
    color: '#8b5c20',
    badgeBg: '#fdf6ee',
    badgeColor: '#8b5c20',
    confidence: 'Medium (78%)',
    savings: '₹140 / t potential',
    risk: 'Moderate',
    riskColor: '#8b5c20',
    explanation:
      'CBOT soybean futures show consolidation around $385–$390/bu. Brazilian export shipments are steady. Defer spot purchase 10–14 days to observe Kharif second-flush arrivals.',
    actionLabel: 'Set Price Alert & Hold',
  },
  {
    type: 'IMPORT',
    icon: Globe,
    color: '#1d4ed8',
    badgeBg: '#eff6ff',
    badgeColor: '#1d4ed8',
    confidence: 'High (91%)',
    savings: '₹520 / t vs domestic spike',
    risk: 'Moderate (FX & Freight)',
    riskColor: '#8b5c20',
    explanation:
      'If domestic spot breaches ₹5,400/t or USD/INR strengthens to ₹83.00, imported South American cargo delivered to Kandla port yields immediate delivered cost advantage.',
    actionLabel: 'Initiate CIF Import Tranche',
  },
  {
    type: 'INCREASE STOCK',
    icon: ArrowUpCircle,
    color: '#7c3aed',
    badgeBg: '#f5f3ff',
    badgeColor: '#7c3aed',
    confidence: 'High (95%)',
    savings: '₹280 / t carrying arbitrage',
    risk: 'Low (Within Silo Limits)',
    riskColor: '#3c6b2f',
    explanation:
      'Warehouse silo capacity utilization is 56.4% (2,820 t / 5,000 t). Absorbing an additional 800 t safety stock buffers against transport strikes and plant crushing surges.',
    actionLabel: 'Expand Silo Buffer +800t',
  },
];

interface DemoRecommendationsGalleryProps {
  onSelectAction?: (recType: string) => void;
}

export function DemoRecommendationsGallery({ onSelectAction }: DemoRecommendationsGalleryProps) {
  const [selected, setSelected] = useState<string>('BUY NOW');

  if (!IS_DEMO_MODE) return null;

  return (
    <Card
      title="Strategic Recommendation Profiles (Decision Engine Archetypes)"
      eyebrow="MULTI-CRITERIA DECISION MATRIX · DEMO PRESETS"
      intro="Four operational guidance archetypes calibrated by the MILP solver and XGBoost forecast confidence. Select an archetype to inspect decision rationale and simulated outcomes."
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '14px',
          marginTop: '12px',
        }}
      >
        {DEMO_RECOMMENDATION_TYPES.map((rec) => {
          const isCurrent = selected === rec.type;
          const IconComponent = rec.icon;
          return (
            <div
              key={rec.type}
              onClick={() => setSelected(rec.type)}
              style={{
                background: isCurrent ? '#fff' : '#fafbf8',
                border: `2px solid ${isCurrent ? rec.color : '#e7e9df'}`,
                borderRadius: '8px',
                padding: '16px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                boxShadow: isCurrent ? `0 4px 12px ${rec.color}22` : 'none',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <IconComponent size={18} style={{ color: rec.color }} />
                  <span style={{ fontWeight: 700, fontSize: '13px', color: '#1f241a' }}>{rec.type}</span>
                </div>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '12px',
                    background: rec.badgeBg,
                    color: rec.badgeColor,
                  }}
                >
                  {rec.confidence}
                </span>
              </div>

              <div style={{ fontSize: '11px', display: 'grid', gap: '4px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#727a6c' }}>Expected Savings:</span>
                  <span style={{ fontWeight: 700, color: rec.color }}>{rec.savings}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#727a6c' }}>Risk Level:</span>
                  <span style={{ fontWeight: 600, color: rec.riskColor }}>{rec.risk}</span>
                </div>
              </div>

              <p style={{ fontSize: '11px', color: '#555d4e', lineHeight: 1.5, minHeight: '66px', margin: '0 0 12px' }}>
                {rec.explanation}
              </p>

              <Button
                variant={isCurrent ? 'primary' : 'secondary'}
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelected(rec.type);
                  onSelectAction?.(rec.type);
                }}
                style={{ width: '100%', fontSize: '11px' }}
              >
                {rec.actionLabel}
              </Button>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
