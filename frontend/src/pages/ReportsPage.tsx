import { useState } from 'react';
import { Check, Download, FileSpreadsheet } from 'lucide-react';
import { DEMO_CAMPAIGNS, DEMO_REPORTS } from '../data/demoData.ts';
import {
  formatCount,
  formatInr,
  formatShortDate,
  type AnalyticsWorkspaceSnapshot,
} from '../services/analyticsService.ts';
import type {
  AnalyticsFilterState,
  ConnectionMode,
  NavigationPageId,
  ReportDefinition,
} from '../types/marketing.ts';
import { downloadCsvFile } from '../utils/csvExport.ts';
import { ProviderMark, StatusBadge } from '../components/ui/StatusBadge.tsx';

interface ReportsPageProps {
  filters: AnalyticsFilterState;
  snapshot: AnalyticsWorkspaceSnapshot;
  metaConnectionMode: ConnectionMode;
  onNavigate: (page: NavigationPageId) => void;
}

export function buildReportCsvPayload(
  report: ReportDefinition,
  snapshot: AnalyticsWorkspaceSnapshot,
): { filename: string; headers: string[]; rows: (string | number)[][] } {
  const campaignNameMap = new Map(DEMO_CAMPAIGNS.map((c) => [c.id, c.name]));

  if (report.granularity === 'Daily Breakdown') {
    return {
      filename: 'fliphq_acme_digital_daily_results_demo.csv',
      headers: [
        'Date',
        'Campaign',
        'Platform',
        'Spend (INR)',
        'Impressions',
        'Clicks',
        'Leads',
      ],
      rows: snapshot.filteredDailyRows.map((r) => [
        r.date,
        campaignNameMap.get(r.campaignId) ?? r.campaignId,
        'Meta Ads (Sample)',
        r.spend,
        r.impressions,
        r.clicks,
        r.leads,
      ]),
    };
  }

  if (report.granularity === 'Lead Efficiency') {
    return {
      filename: 'fliphq_acme_digital_cost_per_lead_demo.csv',
      headers: [
        'Campaign',
        'Goal',
        'Platform',
        'Spend (INR)',
        'Leads',
        'Cost per Lead (INR)',
      ],
      rows: snapshot.campaigns.map((c) => [
        c.campaignName,
        c.objective,
        `${c.platformLabel} (Sample)`,
        c.spend,
        c.leads,
        c.costPerLead !== null ? Number(c.costPerLead.toFixed(2)) : 0,
      ]),
    };
  }

  return {
    filename: 'fliphq_acme_digital_campaign_results_demo.csv',
    headers: [
      'Campaign',
      'Platform',
      'Status',
      'Spend (INR)',
      'Impressions',
      'Clicks',
      'Leads',
      'Cost per Lead (INR)',
    ],
    rows: snapshot.campaigns.map((c) => [
      c.campaignName,
      `${c.platformLabel} (Sample)`,
      c.status,
      c.spend,
      c.impressions,
      c.clicks,
      c.leads,
      c.costPerLead !== null ? Number(c.costPerLead.toFixed(2)) : 0,
    ]),
  };
}

export function ReportsPage({
  filters,
  snapshot,
  metaConnectionMode,
  onNavigate,
}: ReportsPageProps) {
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const activePeriodLabel = `${formatShortDate(filters.dateFrom)} – ${formatShortDate(
    filters.dateTo,
  )} 2026`;

  const handleDownloadCsv = (report: ReportDefinition) => {
    const payload = buildReportCsvPayload(report, snapshot);
    downloadCsvFile(payload.filename, payload.headers, payload.rows);
    setDownloadedId(report.id);
    window.setTimeout(() => {
      setDownloadedId((current) => (current === report.id ? null : current));
    }, 3000);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Reports</h1>
          <p className="page-subtitle">
            Download clean CSV spreadsheets of your campaign results for Excel or Google Sheets.
          </p>
        </div>
        <StatusBadge tone="info" label="Sample reports · Demo data" showDot={false} />
      </div>

      {metaConnectionMode === 'disconnected' || snapshot.campaigns.length === 0 ? (
        <section className="surface-panel">
          <div className="empty-state">
            <div className="empty-state-title">No campaign data available to download</div>
            <div className="empty-state-desc">
              Connect a sample Meta Ads account on the Data Sources screen to download reports.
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
                <h2 className="panel-title">Ready-to-Download Reports</h2>
                <p className="panel-subtitle">
                  Downloads include your active filter range ({activePeriodLabel}) from sample Acme
                  Digital data
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onNavigate('destinations')}
              >
                <FileSpreadsheet size={13} aria-hidden="true" />
                <span>Send to Google Sheets</span>
              </button>
            </div>

            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Report Name</th>
                    <th>Reporting Period</th>
                    <th>Data Included</th>
                    <th className="align-right">Download</th>
                  </tr>
                </thead>
                <tbody>
                  {DEMO_REPORTS.map((report) => {
                    const rowCount =
                      report.granularity === 'Daily Breakdown'
                        ? snapshot.filteredDailyRows.length
                        : snapshot.campaigns.length;
                    const justDownloaded = downloadedId === report.id;

                    return (
                      <tr key={report.id}>
                        <td style={{ whiteSpace: 'normal', minWidth: 230, maxWidth: 360 }}>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                            {report.title}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                            {report.description}
                          </div>
                        </td>
                        <td>
                          <div>{activePeriodLabel}</div>
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              fontSize: 11.5,
                              color: 'var(--text-muted)',
                              marginTop: 2,
                            }}
                          >
                            <ProviderMark provider="meta_ads" />
                            <span>{report.sourcePlatform}</span>
                          </div>
                        </td>
                        <td style={{ whiteSpace: 'normal', maxWidth: 260, fontSize: 12.5 }}>
                          <div>{report.lastRefreshedLabel}</div>
                          <div style={{ color: 'var(--text-muted)', marginTop: 2 }}>
                            {rowCount} {rowCount === 1 ? 'row' : 'rows'} ready
                          </div>
                        </td>
                        <td className="align-right">
                          <button
                            type="button"
                            className={`btn btn-sm ${justDownloaded ? '' : 'btn-primary'}`}
                            aria-label={`Download CSV for ${report.title}`}
                            onClick={() => handleDownloadCsv(report)}
                          >
                            {justDownloaded ? (
                              <>
                                <Check size={13} aria-hidden="true" />
                                <span>Downloaded CSV</span>
                              </>
                            ) : (
                              <>
                                <Download size={13} aria-hidden="true" />
                                <span>Download CSV ({rowCount})</span>
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="surface-panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Totals Included in These Reports</h2>
                <p className="panel-subtitle">Summary for {activePeriodLabel}</p>
              </div>
            </div>
            <div
              className="panel-body tabular-nums"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: 14,
              }}
            >
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total Ad Spend</div>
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
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Cost per Lead</div>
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
