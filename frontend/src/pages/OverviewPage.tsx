import { Award, Database, FileSpreadsheet } from 'lucide-react';
import { DEMO_WORKSPACE } from '../data/demoData.ts';
import {
  formatCount,
  formatInr,
  formatShortDate,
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
  onNavigate: (page: NavigationPageId) => void;
  onInspectCampaign: (campaign: AggregatedCampaignRow) => void;
}

export function OverviewPage({
  filters,
  onUpdateFilters,
  snapshot,
  connectedAccounts,
  metaConnectionMode,
  onNavigate,
  onInspectCampaign,
}: OverviewPageProps) {
  const { kpis, dailyTrend, campaigns, platformBreakdown, highlights } = snapshot;
  const isDisconnected = metaConnectionMode === 'disconnected' || connectedAccounts.length === 0;

  const isFullNovember =
    filters.dateFrom === '2026-11-01' && filters.dateTo === '2026-11-30';
  const periodPhrase = isFullNovember
    ? 'in November 2026'
    : `from ${formatShortDate(filters.dateFrom)} to ${formatShortDate(filters.dateTo)}`;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Marketing Overview</h1>
          <p className="page-subtitle">
            See how much you spent on ads and how many leads came in across your connected accounts.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onNavigate('sources')}
          >
            <Database size={14} aria-hidden="true" />
            <span>Connect Account</span>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => onNavigate('destinations')}
          >
            <FileSpreadsheet size={14} aria-hidden="true" />
            <span>Send to Google Sheets</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar" role="region" aria-label="Filter dashboard results">
        <div className="filter-group">
          <div className="filter-field">
            <label htmlFor="ov-date-from" className="filter-label">
              Dates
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
              Ad account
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
      </div>

      {isDisconnected ? (
        <section className="surface-panel">
          <div className="empty-state" style={{ padding: '56px 24px' }}>
            <div className="empty-state-title">No ad account connected right now</div>
            <div className="empty-state-desc">
              Connect a sample {DEMO_WORKSPACE.organizationName} Meta Ads account on the Data
              Sources screen to view your spend, leads, and campaign results.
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
          {/* Plain-English Executive Takeaway + Honest Sample Badge */}
          <div className="summary-callout">
            <span>
              You spent <strong>{formatInr(kpis.totalSpend)}</strong> {periodPhrase}, received{' '}
              <strong>{formatCount(kpis.totalLeads)} leads</strong>, and your average cost per lead
              was{' '}
              <strong>
                {kpis.costPerLead !== null ? formatInr(kpis.costPerLead, true) : '—'}
              </strong>
              .
            </span>
            <StatusBadge
              tone="info"
              label={`Sample data · ${DEMO_WORKSPACE.organizationName}`}
              showDot={false}
            />
          </div>

          {/* 5 Clear KPIs */}
          <section className="kpi-strip tabular-nums" aria-label="Summary numbers">
            <div className="kpi-cell">
              <div className="kpi-label">Total Ad Spend</div>
              <div className="kpi-value">{formatInr(kpis.totalSpend)}</div>
              <div className="kpi-subtext">
                Across {kpis.activeCampaignCount} active{' '}
                {kpis.activeCampaignCount === 1 ? 'campaign' : 'campaigns'}
              </div>
            </div>

            <div className="kpi-cell">
              <div className="kpi-label">Total Impressions</div>
              <div className="kpi-value">{formatCount(kpis.totalImpressions)}</div>
              <div className="kpi-subtext">Times your ads were shown</div>
            </div>

            <div className="kpi-cell">
              <div className="kpi-label">Total Clicks</div>
              <div className="kpi-value">{formatCount(kpis.totalClicks)}</div>
              <div className="kpi-subtext">Clicks on your ads</div>
            </div>

            <div className="kpi-cell">
              <div className="kpi-label">Total Leads</div>
              <div className="kpi-value">{formatCount(kpis.totalLeads)}</div>
              <div className="kpi-subtext">People who shared their details</div>
            </div>

            <div className="kpi-cell">
              <div className="kpi-label">Cost per Lead</div>
              <div className="kpi-value">
                {kpis.costPerLead !== null ? formatInr(kpis.costPerLead, true) : '—'}
              </div>
              <div className="kpi-subtext">Average spend for each lead</div>
            </div>
          </section>

          {/* Chart + Platform & Best-Performing Campaigns */}
          <div className="overview-charts-grid">
            <PerformanceTrendChart data={dailyTrend} />

            <section className="surface-panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Platform-wise Results &amp; Top Campaigns</h2>
                  <p className="panel-subtitle">Where your spend and leads came from</p>
                </div>
              </div>

              <div
                className="panel-body tabular-nums"
                style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
              >
                <div className="breakdown-list">
                  {platformBreakdown.map((item) => {
                    const active = item.connectionMode !== 'disconnected';
                    return (
                      <div key={item.platform} className="breakdown-item">
                        <div className="breakdown-row-top">
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                            <ProviderMark provider={item.platform} />
                            <span
                              style={{
                                fontWeight: active ? 600 : 500,
                                color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                              }}
                            >
                              {item.platformLabel}
                            </span>
                          </span>
                          {active ? (
                            <span style={{ fontWeight: 600 }}>
                              {formatInr(item.spend)} · {formatCount(item.leads)} leads
                            </span>
                          ) : (
                            <StatusBadge
                              tone="neutral"
                              label={item.platform === 'meta_ads' ? 'Not connected' : 'Coming soon'}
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
                      </div>
                    );
                  })}
                </div>

                {highlights.lowestCplCampaign && highlights.mostLeadsCampaign && (
                  <div
                    style={{
                      paddingTop: 14,
                      borderTop: '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 12,
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <Award size={14} color="var(--accent-secondary)" aria-hidden="true" />
                      <span>Best-Performing Campaigns</span>
                    </div>

                    <div
                      style={{
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--status-success-bg)',
                        border: '1px solid var(--status-success-border)',
                        fontSize: 12.5,
                        color: 'var(--status-success-fg)',
                      }}
                    >
                      <strong>{highlights.lowestCplCampaign.campaignName}</strong> brought in{' '}
                      <strong>{formatCount(highlights.lowestCplCampaign.leads)} leads</strong> at
                      the lowest cost per lead (
                      <strong>
                        {highlights.lowestCplCampaign.costPerLead !== null
                          ? formatInr(highlights.lowestCplCampaign.costPerLead, true)
                          : '—'}
                      </strong>
                      ).
                    </div>

                    {campaigns.map((c) => (
                      <div key={c.campaignId} className="breakdown-item" style={{ gap: 4 }}>
                        <div className="breakdown-row-top" style={{ fontSize: 12.5 }}>
                          <span>{c.campaignName}</span>
                          <span style={{ color: 'var(--text-secondary)' }}>
                            {formatCount(c.leads)} leads ({c.shareOfLeadsPercent.toFixed(0)}%)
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

          {/* Campaign Results Table */}
          <CampaignPerformanceTable
            campaigns={campaigns}
            subtitle="Click any campaign to see who saw the ads, daily budget, and daily results"
            onSelectCampaign={onInspectCampaign}
          />
        </>
      )}
    </>
  );
}
