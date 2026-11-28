'use client';

import React from 'react';
import { Download, Printer } from 'lucide-react';
import {
  RecommendationData,
  ForecastData,
  LandedCostParity,
  SettingsData,
  SeriesStatus,
} from '../lib/types';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { PrintableReportBody } from './modals/PrintableReportBody';
import { IS_DEMO_MODE } from '../lib/demo';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  recommendation: RecommendationData | null;
  forecast: ForecastData | null;
  parity: LandedCostParity | null;
  settings: SettingsData | null;
  seriesList: SeriesStatus[];
}

export function ReportModal({
  isOpen,
  onClose,
  recommendation,
  forecast,
  parity,
  settings,
}: ReportModalProps) {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCSV = () => {
    const lines = recommendation?.buy_plan?.plan_lines || [];
    const headers = ['Week Index', 'Week Start', 'Route', 'Lots', 'Quantity (t)', 'Unit Cost (INR/t)', 'Total Cost (INR)'];
    const rows = lines.map((l) => [
      l.week_index,
      l.week_start,
      l.route,
      l.lots,
      l.quantity_t,
      l.unit_cost_p50,
      l.total_cost_p50,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['# SoyBuy Weekly Procurement Schedule (DEMO MODE - Synthetic Data)', '']
        .concat([headers.join(',')])
        .concat(rows.map((e) => e.join(',')))
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `soybuy_procurement_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>Executive Procurement Report Dossier</span>
          {IS_DEMO_MODE && (
            <span
              style={{
                fontSize: '11px',
                background: '#fef3c7',
                color: '#92400e',
                border: '1px solid #fde68a',
                padding: '2px 8px',
                borderRadius: '12px',
                fontWeight: 600,
              }}
            >
              DEMO MODE – Synthetic Data
            </span>
          )}
        </div>
      }
      maxWidth="840px"
      actions={
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button variant="secondary" onClick={handleDownloadCSV} icon={Download}>
            Download CSV
          </Button>
          <Button variant="primary" onClick={handlePrint} icon={Printer}>
            Print / Save PDF
          </Button>
        </div>
      }
    >
      <PrintableReportBody
        recommendation={recommendation}
        forecast={forecast}
        parity={parity}
        settings={settings}
        dateStr={dateStr}
        timeStr={timeStr}
      />
    </Modal>
  );
}
