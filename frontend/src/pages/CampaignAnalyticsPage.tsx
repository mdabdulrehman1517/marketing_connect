import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Search, X } from 'lucide-react';
import {
  formatCount,
  formatInr,
  formatPercent,
  queryCampaignDailySeries,
  queryWorkspaceAnalytics,
} from '../services/analyticsService.ts';
import type {
  AggregatedCampaignRow,
  AnalyticsFilterState,
  CampaignStatus,
  ConnectionMode,
  DemoAdAccount,
  NavigationPageId,
  ProviderId,
} from '../types/marketing.ts';
import { CampaignPerformanceTable } from '../components/tables/CampaignPerformanceTable.tsx';
import { CampaignStatusBadge, ProviderMark, StatusBadge } from '../components/ui/StatusBadge.tsx';

interface CampaignAnalyticsPageProps {
  filters: AnalyticsFilterState;
  onUpdateFilters: (patch: Partial<AnalyticsFilterState>) => void;
  metaConnectionMode: ConnectionMode;
  selectedAccountIds: string[];
  connectedAccounts: DemoAdAccount[];
  inspectedCampaignId: string | null;
  onInspectCampaignId: (campaignId: string | null) => void;
  onNavigate: (page: NavigationPageId) => void;
}

export function CampaignAnalyticsPage({
  filters,
  onUpdateFilters,
  metaConnectionMode,
  selectedAccountIds,
  connectedAccounts,
  inspectedCampaignId,
  onInspectCampaignId,
  onNavigate,
}: CampaignAnalyticsPageProps) {
  const analytics = useMemo(
    () => queryWorkspaceAnalytics(filters, metaConnectionMode, selectedAccountIds),
    [filters, metaConnectionMode, selectedAccountIds],
  );

  const inspectedCampaign: AggregatedCampaignRow | null = useMemo(() => {
    if (!inspectedCampaignId) return null;
    return analytics.campaigns.find((c) => c.campaignId === inspectedCampaignId) ?? null;
  }, [analytics.campaigns, inspectedCampaignId]);

  const inspectedSeries = useMemo(() => {
    if (!inspectedCampaign) return [];
    return queryCampaignDailySeries(
      inspectedCampaign.campaignId,
      filters.dateFrom,
      filters.dateTo,
    );
  }, [filters.dateFrom, filters.dateTo, inspectedCampaign]);

  const isDisconnected = metaConnectionMode === 'disconnected' || connectedAccounts.length === 0;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Campaign Analytics</h1>
          <p className="page-subtitle">
            Compare campaign spend efficiency, lead generation volume, and daily pacing.
          </p>
        </div>
        <StatusBadge tone="info" label="Demo dataset · Acme Digital" showDot={false} />
      </div>

      {/* Filter Bar: Date range, Platform, Status, Search */}
      <div className="filter-bar" role="region" aria-label="Campaign analytics filters">
        <div className="filter-group">
          <div className="filter-field">
            <label htmlFor="ca-date-from" className="filter-label">
              Period
            </label>
            <input
              id="ca-date-from"
              type="date"
              className="input-control"
              min="2026-11-01"
              max={filters.dateTo}
              value={filters.dateFrom}
              onChange={(e) => onUpdateFilters({ dateFrom: e.target.value || '2026-11-01' })}
            />
            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>to</span>
            <input
              id="ca-date-to"
              type="date"
              aria-label="End date"
              className="input-control"
              min={filters.dateFrom}
              max="2026-11-30"
              value={filters.dateTo}
              onChange={(e) => onUpdateFilters({ dateTo: e.target.value || '2026-11-30' })}
            />
          </div>

          <div className="filter-field">
            <label htmlFor="ca-platform" className="filter-label">
              Platform
            </label>
            <select
              id="ca-platform"
              className="select-control"
              value={filters.platform}
              onChange={(e) =>
                onUpdateFilters({ platform: e.target.value as 'all' | ProviderId })
              }
            >
              <option value="all">All platforms</option>
              <option value="meta_ads">Meta Ads</option>
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="ca-status" className="filter-label">
              Status
            </label>
            <select
              id="ca-status"
              className="select-control"
              value={filters.status ?? 'all'}
              onChange={(e) =>
                onUpdateFilters({ status: e.target.value as 'all' | CampaignStatus })
              }
            >
              <option value="all">All statuses</option>
              <option value="Active">Active</option>
              <option value="Paused">Paused</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="search-input-wrap">
            <Search size={14} className="search-input-icon" />
            <input
              type="search"
              className="search-input"
              style={{ height: 34, background: 'var(--bg-surface)' }}
              placeholder="Search campaign or objective..."
              value={filters.searchQuery ?? ''}
              onChange={(e) => onUpdateFilters({ searchQuery: e.target.value })}
            />
          </div>
        </div>

        {(filters.status !== 'all' ||
          (filters.searchQuery && filters.searchQuery.trim() !== '') ||
          filters.dateFrom !== '2026-11-01' ||
          filters.dateTo !== '2026-11-30') && (
          <button
            type="button"
            className="btn btn-sm"
            onClick={() =>
              onUpdateFilters({
                dateFrom: '2026-11-01',
                dateTo: '2026-11-30',
                platform: 'all',
                status: 'all',
                searchQuery: '',
              })
            }
          >
            Reset filters
          </button>
        )}
      </div>

      {isDisconnected ? (
        <section className="surface-panel">
          <div className="empty-state">
            <div className="empty-state-title">No connected advertising accounts</div>
            <div className="empty-state-desc">
              Connect a sample Meta Ads account on the Data Sources page to analyze campaigns.
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('sources')}
            >
              Go to Data Sources
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Spend Trend & Leads Trend side by side */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
              gap: 16,
            }}
          >
            <section className="surface-panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Ad Spend Trend</h2>
                  <p className="panel-subtitle">
                    Total {formatInr(analytics.kpis.totalSpend)} across filtered campaigns
                  </p>
                </div>
              </div>
              <div className="panel-body">
                <div style={{ width: '100%', height: 210 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.dailyTrend}>
                      <defs>
                        <linearGradient id="caSpendGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.16} />
                          <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceef2" />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={{ stroke: '#e2e5ec' }}
                        tick={{ fill: '#6b7280', fontSize: 11 }}
                        minTickGap={24}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        width={52}
                        tick={{ fill: '#6b7280', fontSize: 11 }}
                        tickFormatter={(v: number) => `₹${(v / 1000).toFixed(1)}k`}
                      />
                      <Tooltip
                        formatter={(val) => [formatInr(Number(val ?? 0)), 'Ad Spend']}
                        labelFormatter={(lbl) => `${String(lbl)} 2026`}
                      />
                      <Area
                        type="monotone"
                        dataKey="spend"
                        stroke="#4f46e5"
                        strokeWidth={2}
                        fill="url(#caSpendGrad)"
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            <section className="surface-panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Leads Trend</h2>
                  <p className="panel-subtitle">
                    {formatCount(analytics.kpis.totalLeads)} leads · Avg CPL{' '}
                    {analytics.kpis.costPerLead !== null
                      ? formatInr(analytics.kpis.costPerLead, true)
                      : '—'}
                  </p>
                </div>
              </div>
              <div className="panel-body">
                <div style={{ width: '100%', height: 210 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.dailyTrend}>
                      <defs>
                        <linearGradient id="caLeadsGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0d9488" stopOpacity={0.16} />
                          <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceef2" />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={{ stroke: '#e2e5ec' }}
                        tick={{ fill: '#6b7280', fontSize: 11 }}
                        minTickGap={24}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        width={38}
                        tick={{ fill: '#6b7280', fontSize: 11 }}
                      />
                      <Tooltip
                        formatter={(val) => [formatCount(Number(val ?? 0)), 'Leads']}
                        labelFormatter={(lbl) => `${String(lbl)} 2026`}
                      />
                      <Area
                        type="monotone"
                        dataKey="leads"
                        stroke="#0d9488"
                        strokeWidth={2}
                        fill="url(#caLeadsGrad)"
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>
          </div>

          {/* Campaign Comparison Bar Chart */}
          {analytics.campaigns.length > 0 && (
            <section className="surface-panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Campaign Comparison — Leads vs. Cost Per Lead</h2>
                  <p className="panel-subtitle">
                    Identify which campaigns generate the highest lead volume at the lowest unit cost
                  </p>
                </div>
              </div>
              <div
                className="panel-body"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 1.4fr) minmax(260px, 1fr)',
                  gap: 20,
                  alignItems: 'center',
                }}
              >
                <div style={{ width: '100%', height: 210 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={analytics.campaigns}
                      margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceef2" />
                      <XAxis
                        dataKey="campaignName"
                        tickLine={false}
                        axisLine={{ stroke: '#e2e5ec' }}
                        tick={{ fill: '#374151', fontSize: 12, fontWeight: 500 }}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        width={44}
                        tick={{ fill: '#6b7280', fontSize: 11.5 }}
                      />
                      <Tooltip
                        formatter={(val, name) => [
                          name === 'leads'
                            ? `${formatCount(Number(val ?? 0))} leads`
                            : `${formatCount(Number(val ?? 0))} conversions`,
                          name === 'leads' ? 'Total Leads' : 'Qualified Conversions',
                        ]}
                      />
                      <Bar dataKey="leads" fill="#4f46e5" radius={[4, 4, 0, 0]} maxBarSize={48} />
                      <Bar
                        dataKey="conversions"
                        fill="#0d9488"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={48}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div
                  className="tabular-nums"
                  style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
                >
                  {analytics.campaigns.map((c) => (
                    <button
                      key={c.campaignId}
                      type="button"
                      onClick={() => onInspectCampaignId(c.campaignId)}
                      style={{
                        textAlign: 'left',
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        border: `1px solid ${
                          inspectedCampaignId === c.campaignId
                            ? 'var(--accent-primary)'
                            : 'var(--border-default)'
                        }`,
                        background:
                          inspectedCampaignId === c.campaignId
                            ? 'var(--bg-surface-selected)'
                            : 'var(--bg-surface-subtle)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontWeight: 600,
                          fontSize: 13,
                        }}
                      >
                        <span>{c.campaignName}</span>
                        <span style={{ color: 'var(--accent-primary)' }}>
                          CPL {c.costPerLead !== null ? formatInr(c.costPerLead, true) : '—'}
                        </span>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: 12,
                          color: 'var(--text-muted)',
                          marginTop: 3,
                        }}
                      >
                        <span>Spend {formatInr(c.spend)}</span>
                        <span>
                          {formatCount(c.leads)} leads · {formatCount(c.conversions)} conversions
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Campaign Performance Table (Click row to open detail drawer) */}
          <CampaignPerformanceTable
            campaigns={analytics.campaigns}
            selectedCampaignId={inspectedCampaignId}
            onSelectCampaign={(row) => onInspectCampaignId(row.campaignId)}
            externalSearchQuery={filters.searchQuery ?? ''}
            onExternalSearchChange={(q) => onUpdateFilters({ searchQuery: q })}
            subtitle="Select any campaign row to open its full audience, budget, and daily performance breakdown"
          />
        </>
      )}

      {/* Slide-Over Campaign Detail Panel */}
      {inspectedCampaign && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="campaign-drawer-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onInspectCampaignId(null);
          }}
        >
          <aside className="drawer-panel">
            <div className="modal-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <ProviderMark provider={inspectedCampaign.platform} />
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {inspectedCampaign.platformLabel} · {inspectedCampaign.accountName}
                  </span>
                  <CampaignStatusBadge status={inspectedCampaign.status} />
                </div>
                <h2 id="campaign-drawer-title" style={{ fontSize: 17, fontWeight: 600 }}>
                  {inspectedCampaign.campaignName}
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onInspectCampaignId(null)}
                aria-label="Close campaign details"
              >
                <X size={15} />
              </button>
            </div>

            <div className="modal-body tabular-nums" style={{ flex: 1 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 10,
                }}
              >
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-default)',
                    background: 'var(--bg-surface-subtle)',
                  }}
                >
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Ad Spend</div>
                  <div style={{ fontSize: 17, fontWeight: 600, marginTop: 2 }}>
                    {formatInr(inspectedCampaign.spend)}
                  </div>
                </div>
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-default)',
                    background: 'var(--bg-surface-subtle)',
                  }}
                >
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Leads</div>
                  <div style={{ fontSize: 17, fontWeight: 600, marginTop: 2 }}>
                    {formatCount(inspectedCampaign.leads)}
                  </div>
                </div>
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-default)',
                    background: 'var(--bg-surface-subtle)',
                  }}
                >
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Cost Per Lead</div>
                  <div style={{ fontSize: 17, fontWeight: 600, marginTop: 2 }}>
                    {inspectedCampaign.costPerLead !== null
                      ? formatInr(inspectedCampaign.costPerLead, true)
                      : '—'}
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: '12px 14px',
                  border: '1px solid var(--border-default)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  fontSize: 12.5,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Business Objective</span>
                  <strong>{inspectedCampaign.objective}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Daily Budget Target</span>
                  <strong>{formatInr(inspectedCampaign.dailyBudgetInr)} / day</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Impressions / Clicks</span>
                  <strong>
                    {formatCount(inspectedCampaign.impressions)} /{' '}
                    {formatCount(inspectedCampaign.clicks)} (
                    {formatPercent(inspectedCampaign.ctrPercent)} CTR)
                  </strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Qualified Conversions</span>
                  <strong>{formatCount(inspectedCampaign.conversions)}</strong>
                </div>
                <div
                  style={{
                    paddingTop: 8,
                    borderTop: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 2 }}>
                    Audience Summary
                  </div>
                  {inspectedCampaign.audienceSummary}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 2 }}>
                    Active Placements
                  </div>
                  {inspectedCampaign.placements}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    marginBottom: 8,
                    color: 'var(--text-primary)',
                  }}
                >
                  Daily Lead Delivery ({filters.dateFrom} to {filters.dateTo})
                </div>
                <div
                  style={{
                    width: '100%',
                    height: 195,
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-md)',
                    padding: '10px 8px 4px 0',
                  }}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={inspectedSeries}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceef2" />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={{ stroke: '#e2e5ec' }}
                        tick={{ fill: '#6b7280', fontSize: 11 }}
                        minTickGap={22}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        width={36}
                        tick={{ fill: '#6b7280', fontSize: 11 }}
                      />
                      <Tooltip
                        formatter={(val) => [`${formatCount(Number(val ?? 0))} leads`, 'Leads']}
                      />
                      <Area
                        type="monotone"
                        dataKey="leads"
                        stroke="#0d9488"
                        strokeWidth={2}
                        fill="#ccfbf1"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn"
                onClick={() => {
                  onInspectCampaignId(null);
                  onNavigate('destinations');
                }}
              >
                Export to Google Sheets
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onInspectCampaignId(null)}
              >
                Done
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
