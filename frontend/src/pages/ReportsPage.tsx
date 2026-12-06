import { Download, FileSpreadsheet } from 'lucide-react';
import { DEMO_CAMPAIGNS, DEMO_REPORTS } from '../data/demoData.ts';
import {
  formatCount,
  formatInr,
  type AnalyticsWorkspaceSnapshot,
} from '../services/analyticsService.ts';
import type {
  ConnectionMode,
  NavigationPageId,
  ReportDefinition,
} from '../types/marketing.ts';
import { ProviderMark, StatusBadge } from '../components/ui/StatusBadge.tsx';

interface ReportsPageProps {
  snapshot: AnalyticsWorkspaceSnapshot;
  metaConnectionMode: ConnectionMode;
  onNavigate: (page: NavigationPageId) => void;
}

function triggerCsvDownload(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function ReportsPage({
  snapshot,
  metaConnectionMode,
  onNavigate,
}: ReportsPageProps) {
  const campaignNameMap = new Map(DEMO_CAMPAIGNS.map((c) => [c.id, c.name]));

  const handleDownloadDemoCsv = (report: ReportDefinition) => {
    if (report.granularity === 'Daily Breakdown') {
      triggerCsvDownload(
        'acme_digital_nov2026_daily_demo.csv',
        ['Date', 'Campaign', 'Platform', 'Spend_INR', 'Impressions', 'Clicks', 'Leads', 'Conversions'],
        snapshot.filteredDailyRows.map((r) => [
          r.date,
          campaignNameMap.get(r.campaignId) ?? r.campaignId,
          'Meta Ads (Demo)',
          r.spend,
          r.impressions,
          r.clicks,
          r.leads,
          r.conversions,
        ]),
      );
      return;
    }

    triggerCsvDownload(
      `acme_digital_${report.id}_demo.csv`,
      [
        'Campaign',
        'Platform',
        'Status',
        'Spend_INR',
        'Impressions',
        'Clicks',
        'Leads',
        'Cost_Per_Lead_INR',
        'Conversions',
      ],
      snapshot.campaigns.map((c) => [
        c.campaignName,
        `${c.platformLabel} (Demo)`,
        c.status,
        c.spend,
        c.impressions,
        c.clicks,
        c.leads,
        c.costPerLead !== null ? Number(c.costPerLead.toFixed(2)) : 0,
        c.conversions,
      ]),
    );
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Reports</h1>
          <p className="page-subtitle">
            Standardized reporting views derived from your workspace dataset.
          </p>
        </div>
        <StatusBadge tone="info" label="Sample reports · Demo data" showDot={false} />
      </div>

      {metaConnectionMode === 'disconnected' || snapshot.campaigns.length === 0 ? (
        <section className="surface-panel">
          <div className="empty-state">
            <div className="empty-state-title">No active source data for reports</div>
            <div className="empty-state-desc">
              Connect a sample Meta Ads account in Data Sources to generate standardized reports.
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('sources')}
            >
              Connect Meta Ads (Demo)
            </button>
          </div>
        </section>
      ) : (
        <>
          <section className="surface-panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Available Workspace Reports</h2>
                <p className="panel-subtitle">
                  All templates below reflect the centralized Acme Digital sample dataset (no
                  historical external exports have occurred)
                </p>
              </div>
            </div>

            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Report</th>
                    <th>Reporting Period</th>
                    <th>Source Platform</th>
                    <th>Data Status</th>
                    <th className="align-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {DEMO_REPORTS.map((report) => (
                    <tr key={report.id}>
                      <td style={{ whiteSpace: 'normal', minWidth: 240, maxWidth: 360 }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {report.title}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          {report.description}
                        </div>
                      </td>
                      <td>{report.periodLabel}</td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <ProviderMark provider="meta_ads" />
                          <span>{report.sourcePlatform}</span>
                        </span>
                      </td>
                      <td>
                        <StatusBadge
                          tone="warning"
                          label={report.lastRefreshedLabel}
                          showDot={false}
                        />
                      </td>
                      <td className="align-right">
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            justifyContent: 'flex-end',
                          }}
                        >
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => handleDownloadDemoCsv(report)}
                          >
                            <Download size={13} />
                            <span>Download CSV</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => onNavigate('destinations')}
                          >
                            <FileSpreadsheet size={13} />
                            <span>Sheets Setup</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="surface-panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Current Period Snapshot Summary</h2>
                <p className="panel-subtitle">
                  Underlying totals feeding all report exports in the active date filter
                </p>
              </div>
            </div>
            <div
              className="panel-body tabular-nums"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 14,
              }}
            >
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total Spend</div>
                <div style={{ fontSize: 18, fontWeight: 600, marginTop: 2 }}>
                  {formatInr(snapshot.kpis.totalSpend)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total Impressions</div>
                <div style={{ fontSize: 18, fontWeight: 600, marginTop: 2 }}>
                  {formatCount(snapshot.kpis.totalImpressions)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total Clicks</div>
                <div style={{ fontSize: 18, fontWeight: 600, marginTop: 2 }}>
                  {formatCount(snapshot.kpis.totalClicks)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total Leads</div>
                <div style={{ fontSize: 18, fontWeight: 600, marginTop: 2 }}>
                  {formatCount(snapshot.kpis.totalLeads)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Average CPL</div>
                <div style={{ fontSize: 18, fontWeight: 600, marginTop: 2 }}>
                  {snapshot.kpis.costPerLead !== null
                    ? formatInr(snapshot.kpis.costPerLead, true)
                    : '—'}
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </>
  );
}
