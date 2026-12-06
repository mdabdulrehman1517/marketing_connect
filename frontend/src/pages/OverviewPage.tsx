import { ArrowRight, Database, FileSpreadsheet, RotateCcw } from 'lucide-react';
import { DEMO_WORKSPACE } from '../data/demoData.ts';
import {
  formatCount,
  formatInr,
  formatPercent,
  type AnalyticsWorkspaceSnapshot,
} from '../services/analyticsService.ts';
import type {
  AggregatedCampaignRow,
  AnalyticsFilterState,
  ConnectionMode,
  DemoAdAccount,
  NavigationPageId,
  ProviderId,
} from '../types/marketing.ts';
import { PerformanceTrendChart } from '../components/charts/PerformanceTrendChart.tsx';
import { CampaignPerformanceTable } from '../components/tables/CampaignPerformanceTable.tsx';
import { ProviderMark, StatusBadge } from '../components/ui/StatusBadge.tsx';

interface OverviewPageProps {
  filters: AnalyticsFilterState;
  onUpdateFilters: (patch: Partial<AnalyticsFilterState>) => void;
  snapshot: AnalyticsWorkspaceSnapshot;
  connectedAccounts: DemoAdAccount[];
  metaConnectionMode: ConnectionMode;
  onRefresh: () => void;
  onNavigate: (page: NavigationPageId) => void;
  onInspectCampaign: (campaign: AggregatedCampaignRow) => void;
}

export function OverviewPage({
  filters,
  onUpdateFilters,
  snapshot,
  connectedAccounts,
  metaConnectionMode,
  onRefresh,
  onNavigate,
  onInspectCampaign,
}: OverviewPageProps) {
  const { kpis, dailyTrend, campaigns, platformBreakdown } = snapshot;
  const isDisconnected = metaConnectionMode === 'disconnected' || connectedAccounts.length === 0;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Marketing Overview</h1>
          <p className="page-subtitle">
            Understand your advertising performance across connected platforms.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onNavigate('sources')}
          >
            <Database size={14} />
            <span>Data Sources</span>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => onNavigate('destinations')}
          >
            <FileSpreadsheet size={14} />
            <span>Export to Google Sheets</span>
          </button>
        </div>
      </div>

      {/* Transparent Sample Data Disclosure */}
      <div className="context-notice">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <StatusBadge tone="info" label="Sample dataset" showDot={false} />
          <span>
            Showing simulated reporting data for <strong>{DEMO_WORKSPACE.organizationName}</strong> (
            {DEMO_WORKSPACE.reportingPeriodLabel}). No live Meta OAuth credentials are active.
          </span>
        </div>
        <button
          type="button"
          className="btn btn-sm"
          style={{ height: 26 }}
          onClick={() => onNavigate('sources')}
        >
          <span>Manage demo connection</span>
          <ArrowRight size={13} />
        </button>
      </div>

      {/* A. Reporting Controls */}
      <div className="filter-bar" role="region" aria-label="Reporting controls">
        <div className="filter-group">
          <div className="filter-field">
            <label htmlFor="ov-date-from" className="filter-label">
              Date range
            </label>
            <input
              id="ov-date-from"
              type="date"
              className="input-control"
              min="2026-11-01"
              max={filters.dateTo}
              value={filters.dateFrom}
              onChange={(e) =>
                onUpdateFilters({ dateFrom: e.target.value || '2026-11-01' })
              }
            />
            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>to</span>
            <input
              id="ov-date-to"
              type="date"
              aria-label="End date"
              className="input-control"
              min={filters.dateFrom}
              max="2026-11-30"
              value={filters.dateTo}
              onChange={(e) =>
                onUpdateFilters({ dateTo: e.target.value || '2026-11-30' })
              }
            />
          </div>

          <div className="filter-field">
            <label htmlFor="ov-platform" className="filter-label">
              Platform
            </label>
            <select
              id="ov-platform"
              className="select-control"
              value={filters.platform}
              onChange={(e) =>
                onUpdateFilters({ platform: e.target.value as 'all' | ProviderId })
              }
            >
              <option value="all">All connected platforms</option>
              <option value="meta_ads">Meta Ads</option>
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="ov-account" className="filter-label">
              Account
            </label>
            <select
              id="ov-account"
              className="select-control"
              value={filters.accountId}
              onChange={(e) => onUpdateFilters({ accountId: e.target.value })}
              disabled={connectedAccounts.length === 0}
            >
              <option value="all">
                All selected accounts ({connectedAccounts.length})
              </option>
              {connectedAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="filter-group">
          {(filters.dateFrom !== '2026-11-01' ||
            filters.dateTo !== '2026-11-30' ||
            filters.platform !== 'all' ||
            filters.accountId !== 'all') && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                onUpdateFilters({
                  dateFrom: '2026-11-01',
                  dateTo: '2026-11-30',
                  platform: 'all',
                  accountId: 'all',
                })
              }
            >
              Reset filters
            </button>
          )}
          <button type="button" className="btn btn-sm" onClick={onRefresh}>
            <RotateCcw size={13} />
            <span>Refresh metrics</span>
          </button>
        </div>
      </div>

      {isDisconnected ? (
        <section className="surface-panel">
          <div className="empty-state" style={{ padding: '56px 24px' }}>
            <div className="empty-state-title">No advertising account currently connected</div>
            <div className="empty-state-desc">
              Meta Ads is disconnected in this demo session. Open Data Sources to connect a sample
              Acme Digital advertising account and populate your workspace metrics.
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
          {/* B. KPI Summary (All derived from centralized Acme Digital dataset, zero fabricated MoM %) */}
          <section className="kpi-strip tabular-nums" aria-label="Key performance indicators">
            <div className="kpi-cell">
              <div className="kpi-label">Total Ad Spend</div>
              <div className="kpi-value">{formatInr(kpis.totalSpend)}</div>
              <div className="kpi-subtext">
                {kpis.activeCampaignCount} active{' '}
                {kpis.activeCampaignCount === 1 ? 'campaign' : 'campaigns'} · {kpis.dayCount}d
              </div>
            </div>

            <div className="kpi-cell">
              <div className="kpi-label">Impressions</div>
              <div className="kpi-value">{formatCount(kpis.totalImpressions)}</div>
              <div className="kpi-subtext">
                CPM{' '}
                {kpis.totalImpressions > 0
                  ? formatInr((kpis.totalSpend * 1000) / kpis.totalImpressions, true)
                  : '—'}
              </div>
            </div>

            <div className="kpi-cell">
              <div className="kpi-label">Clicks</div>
              <div className="kpi-value">{formatCount(kpis.totalClicks)}</div>
              <div className="kpi-subtext">CTR {formatPercent(kpis.ctrPercent)}</div>
            </div>

            <div className="kpi-cell">
              <div className="kpi-label">Leads</div>
              <div className="kpi-value">{formatCount(kpis.totalLeads)}</div>
              <div className="kpi-subtext">
                {formatPercent(kpis.clickToLeadPercent)} click-to-lead rate
              </div>
            </div>

            <div className="kpi-cell">
              <div className="kpi-label">Cost Per Lead</div>
              <div className="kpi-value">
                {kpis.costPerLead !== null ? formatInr(kpis.costPerLead, true) : '—'}
              </div>
              <div className="kpi-subtext">Total spend / total leads</div>
            </div>

            <div className="kpi-cell">
              <div className="kpi-label">Conversions</div>
              <div className="kpi-value">{formatCount(kpis.totalConversions)}</div>
              <div className="kpi-subtext">
                {formatPercent(kpis.leadToConversionPercent, 1)} qualified from leads
              </div>
            </div>
          </section>

          {/* C. Performance Trend & E. Platform Breakdown */}
          <div className="overview-charts-grid">
            <PerformanceTrendChart data={dailyTrend} />

            <section className="surface-panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Platform Contribution</h2>
                  <p className="panel-subtitle">Share of spend and leads by source</p>
                </div>
              </div>

              <div className="panel-body tabular-nums" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div className="breakdown-list">
                  {platformBreakdown.map((item) => {
                    const active = item.connectionMode !== 'disconnected';
                    return (
                      <div key={item.platform} className="breakdown-item">
                        <div className="breakdown-row-top">
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                            <ProviderMark provider={item.platform} />
                            <span style={{ fontWeight: active ? 600 : 500, color: active ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                              {item.platformLabel}
                            </span>
                          </span>
                          {active ? (
                            <span style={{ fontWeight: 600 }}>
                              {formatInr(item.spend)} ({item.shareOfSpendPercent.toFixed(0)}%)
                            </span>
                          ) : (
                            <StatusBadge
                              tone="neutral"
                              label={item.platform === 'meta_ads' ? 'No account' : 'Coming soon'}
                              showDot={false}
                            />
                          )}
                        </div>
                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{ width: `${active ? item.shareOfSpendPercent : 0}%` }}
                          />
                        </div>
                        {active && (
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontSize: 11.5,
                              color: 'var(--text-muted)',
                            }}
                          >
                            <span>{formatCount(item.leads)} leads generated</span>
                            <span>
                              CPL {item.costPerLead !== null ? formatInr(item.costPerLead, true) : '—'}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {campaigns.length > 0 && (
                  <div
                    style={{
                      paddingTop: 14,
                      borderTop: '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                      Lead Share by Active Campaign
                    </div>
                    {campaigns.map((c) => (
                      <div key={c.campaignId} className="breakdown-item" style={{ gap: 4 }}>
                        <div className="breakdown-row-top" style={{ fontSize: 12.5 }}>
                          <span>{c.campaignName}</span>
                          <span style={{ color: 'var(--text-secondary)' }}>
                            {formatCount(c.leads)} leads · {c.shareOfLeadsPercent.toFixed(1)}%
                          </span>
                        </div>
                        <div className="progress-track" style={{ height: 5 }}>
                          <div
                            className="progress-fill teal"
                            style={{ width: `${c.shareOfLeadsPercent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* D. Campaign Performance Table */}
          <CampaignPerformanceTable
            campaigns={campaigns}
            subtitle="Click any campaign row to inspect daily pacing and funnel breakdown in Campaign Analytics"
            onSelectCampaign={onInspectCampaign}
          />
        </>
      )}
    </>
  );
}
