import {
  DEMO_CAMPAIGNS,
  DEMO_DAILY_METRICS,
  DEMO_META_AD_ACCOUNTS,
  PROVIDER_INTEGRATIONS,
} from '../data/demoData.ts';
import type {
  AggregatedCampaignRow,
  AnalyticsFilterState,
  ConnectionMode,
  DailyCampaignMetricRow,
  DailyTrendPoint,
  DemoAdAccount,
  KpiSummary,
  PlatformBreakdownRow,
} from '../types/marketing.ts';

export type CampaignSortField =
  | 'campaignName'
  | 'status'
  | 'spend'
  | 'impressions'
  | 'clicks'
  | 'leads'
  | 'costPerLead';

export type SortDirection = 'asc' | 'desc';

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const integerFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

export function formatInr(amount: number, decimals: boolean = false): string {
  return decimals ? inrDecimalFormatter.format(amount) : inrWholeFormatter.format(amount);
}

export function formatCount(value: number): string {
  return integerFormatter.format(value);
}

export function formatPercent(value: number | null, digits: number = 2): string {
  if (value === null || Number.isNaN(value)) {
    return '—';
  }
  return `${value.toFixed(digits)}%`;
}

export function formatShortDate(isoDate: string): string {
  const [, month, day] = isoDate.split('-');
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const monthIdx = Number(month) - 1;
  return `${Number(day)} ${monthNames[monthIdx] ?? month}`;
}

export function filterAndSortCampaigns(
  campaigns: readonly AggregatedCampaignRow[],
  searchQuery: string,
  sortField: CampaignSortField,
  sortDir: SortDirection,
): AggregatedCampaignRow[] {
  const q = searchQuery.trim().toLowerCase();
  const filtered =
    q === ''
      ? [...campaigns]
      : campaigns.filter(
          (c) =>
            c.campaignName.toLowerCase().includes(q) ||
            c.platformLabel.toLowerCase().includes(q) ||
            c.objective.toLowerCase().includes(q) ||
            c.accountName.toLowerCase().includes(q),
        );

  return filtered.sort((a, b) => {
    let cmp = 0;
    if (sortField === 'campaignName') {
      cmp = a.campaignName.localeCompare(b.campaignName);
    } else if (sortField === 'status') {
      cmp = a.status.localeCompare(b.status);
    } else if (sortField === 'costPerLead') {
      const aVal = a.costPerLead ?? Number.POSITIVE_INFINITY;
      const bVal = b.costPerLead ?? Number.POSITIVE_INFINITY;
      cmp = aVal - bVal;
    } else {
      cmp = a[sortField] - b[sortField];
    }
    return sortDir === 'asc' ? cmp : -cmp;
  });
}

export interface BestCampaignHighlights {
  mostLeadsCampaign: AggregatedCampaignRow | null;
  lowestCplCampaign: AggregatedCampaignRow | null;
}

export function findBestCampaigns(
  campaigns: readonly AggregatedCampaignRow[],
): BestCampaignHighlights {
  if (campaigns.length === 0) {
    return { mostLeadsCampaign: null, lowestCplCampaign: null };
  }

  const mostLeadsCampaign = [...campaigns].sort((a, b) => b.leads - a.leads)[0] ?? null;
  const withLeads = campaigns.filter((c) => c.costPerLead !== null && c.leads > 0);
  const lowestCplCampaign =
    withLeads.sort(
      (a, b) => (a.costPerLead ?? Number.POSITIVE_INFINITY) - (b.costPerLead ?? Number.POSITIVE_INFINITY),
    )[0] ?? null;

  return { mostLeadsCampaign, lowestCplCampaign };
}

export interface AnalyticsWorkspaceSnapshot {
  kpis: KpiSummary;
  dailyTrend: DailyTrendPoint[];
  campaigns: AggregatedCampaignRow[];
  platformBreakdown: PlatformBreakdownRow[];
  filteredDailyRows: DailyCampaignMetricRow[];
  highlights: BestCampaignHighlights;
}

export function queryWorkspaceAnalytics(
  filters: AnalyticsFilterState,
  metaConnectionMode: ConnectionMode,
  selectedAccountIds: readonly string[],
): AnalyticsWorkspaceSnapshot {
  const isMetaActive =
    metaConnectionMode !== 'disconnected' && selectedAccountIds.length > 0;

  const activeAccountSet = new Set(selectedAccountIds);
  const campaignById = new Map(DEMO_CAMPAIGNS.map((c) => [c.id, c]));

  const matchingRows = isMetaActive
    ? DEMO_DAILY_METRICS.filter((row) => {
        if (!activeAccountSet.has(row.accountId)) return false;
        if (row.date < filters.dateFrom || row.date > filters.dateTo) return false;
        if (filters.platform !== 'all' && row.platform !== filters.platform) return false;
        if (filters.accountId !== 'all' && row.accountId !== filters.accountId) return false;

        const campaign = campaignById.get(row.campaignId);
        if (!campaign) return false;
        if (filters.status && filters.status !== 'all' && campaign.status !== filters.status) {
          return false;
        }
        if (filters.searchQuery && filters.searchQuery.trim() !== '') {
          const q = filters.searchQuery.trim().toLowerCase();
          const matchesText =
            campaign.name.toLowerCase().includes(q) ||
            campaign.objective.toLowerCase().includes(q) ||
            campaign.accountName.toLowerCase().includes(q);
          if (!matchesText) return false;
        }
        return true;
      })
    : [];

  let totalSpend = 0;
  let totalImpressions = 0;
  let totalClicks = 0;
  let totalLeads = 0;
  let totalConversions = 0;

  const byDate = new Map<
    string,
    { spend: number; impressions: number; clicks: number; leads: number; conversions: number }
  >();
  const byCampaign = new Map<
    string,
    { spend: number; impressions: number; clicks: number; leads: number; conversions: number }
  >();

  for (const row of matchingRows) {
    totalSpend += row.spend;
    totalImpressions += row.impressions;
    totalClicks += row.clicks;
    totalLeads += row.leads;
    totalConversions += row.conversions;

    const dAcc = byDate.get(row.date) ?? {
      spend: 0,
      impressions: 0,
      clicks: 0,
      leads: 0,
      conversions: 0,
    };
    dAcc.spend += row.spend;
    dAcc.impressions += row.impressions;
    dAcc.clicks += row.clicks;
    dAcc.leads += row.leads;
    dAcc.conversions += row.conversions;
    byDate.set(row.date, dAcc);

    const cAcc = byCampaign.get(row.campaignId) ?? {
      spend: 0,
      impressions: 0,
      clicks: 0,
      leads: 0,
      conversions: 0,
    };
    cAcc.spend += row.spend;
    cAcc.impressions += row.impressions;
    cAcc.clicks += row.clicks;
    cAcc.leads += row.leads;
    cAcc.conversions += row.conversions;
    byCampaign.set(row.campaignId, cAcc);
  }

  const dailyTrend: DailyTrendPoint[] = Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, agg]) => ({
      date,
      label: formatShortDate(date),
      spend: agg.spend,
      impressions: agg.impressions,
      clicks: agg.clicks,
      leads: agg.leads,
      conversions: agg.conversions,
      costPerLead: agg.leads > 0 ? agg.spend / agg.leads : null,
    }));

  const campaigns: AggregatedCampaignRow[] = [];
  for (const meta of DEMO_CAMPAIGNS) {
    if (!activeAccountSet.has(meta.accountId)) continue;
    if (filters.platform !== 'all' && meta.platform !== filters.platform) continue;
    if (filters.accountId !== 'all' && meta.accountId !== filters.accountId) continue;
    if (filters.status && filters.status !== 'all' && meta.status !== filters.status) continue;
    if (filters.searchQuery && filters.searchQuery.trim() !== '') {
      const q = filters.searchQuery.trim().toLowerCase();
      const matchesText =
        meta.name.toLowerCase().includes(q) ||
        meta.objective.toLowerCase().includes(q) ||
        meta.accountName.toLowerCase().includes(q);
      if (!matchesText) continue;
    }

    const stats = byCampaign.get(meta.id);
    if (!stats || !isMetaActive) continue;

    campaigns.push({
      campaignId: meta.id,
      campaignName: meta.name,
      platform: meta.platform,
      platformLabel: meta.platformLabel,
      accountId: meta.accountId,
      accountName: meta.accountName,
      status: meta.status,
      objective: meta.objective,
      audienceSummary: meta.audienceSummary,
      placements: meta.placements,
      dailyBudgetInr: meta.dailyBudgetInr,
      spend: stats.spend,
      impressions: stats.impressions,
      clicks: stats.clicks,
      leads: stats.leads,
      conversions: stats.conversions,
      costPerLead: stats.leads > 0 ? stats.spend / stats.leads : null,
      ctrPercent: stats.impressions > 0 ? (stats.clicks / stats.impressions) * 100 : null,
      shareOfSpendPercent: totalSpend > 0 ? (stats.spend / totalSpend) * 100 : 0,
      shareOfLeadsPercent: totalLeads > 0 ? (stats.leads / totalLeads) * 100 : 0,
    });
  }

  const platformBreakdown: PlatformBreakdownRow[] = PROVIDER_INTEGRATIONS.map((provider) => {
    if (provider.id === 'meta_ads') {
      return {
        platform: 'meta_ads',
        platformLabel: provider.name,
        connectionMode: isMetaActive ? metaConnectionMode : 'disconnected',
        campaignCount: campaigns.length,
        spend: totalSpend,
        impressions: totalImpressions,
        clicks: totalClicks,
        leads: totalLeads,
        conversions: totalConversions,
        costPerLead: totalLeads > 0 ? totalSpend / totalLeads : null,
        shareOfSpendPercent: totalSpend > 0 ? 100 : 0,
        shareOfLeadsPercent: totalLeads > 0 ? 100 : 0,
      };
    }
    return {
      platform: provider.id,
      platformLabel: provider.name,
      connectionMode: 'disconnected',
      campaignCount: 0,
      spend: 0,
      impressions: 0,
      clicks: 0,
      leads: 0,
      conversions: 0,
      costPerLead: null,
      shareOfSpendPercent: 0,
      shareOfLeadsPercent: 0,
    };
  });

  const kpis: KpiSummary = {
    totalSpend,
    totalImpressions,
    totalClicks,
    totalLeads,
    costPerLead: totalLeads > 0 ? totalSpend / totalLeads : null,
    totalConversions,
    ctrPercent: totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : null,
    clickToLeadPercent: totalClicks > 0 ? (totalLeads / totalClicks) * 100 : null,
    leadToConversionPercent: totalLeads > 0 ? (totalConversions / totalLeads) * 100 : null,
    activeCampaignCount: campaigns.filter((c) => c.status === 'Active').length,
    dayCount: dailyTrend.length,
  };

  return {
    kpis,
    dailyTrend,
    campaigns,
    platformBreakdown,
    filteredDailyRows: matchingRows,
    highlights: findBestCampaigns(campaigns),
  };
}

export function queryCampaignDailySeries(
  campaignId: string,
  dateFrom: string,
  dateTo: string,
): DailyTrendPoint[] {
  return DEMO_DAILY_METRICS.filter(
    (r) => r.campaignId === campaignId && r.date >= dateFrom && r.date <= dateTo,
  )
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((r) => ({
      date: r.date,
      label: formatShortDate(r.date),
      spend: r.spend,
      impressions: r.impressions,
      clicks: r.clicks,
      leads: r.leads,
      conversions: r.conversions,
      costPerLead: r.leads > 0 ? r.spend / r.leads : null,
    }));
}

export function getAccessibleDemoAccounts(selectedAccountIds: readonly string[]): DemoAdAccount[] {
  const selectedSet = new Set(selectedAccountIds);
  return DEMO_META_AD_ACCOUNTS.filter((acc) => selectedSet.has(acc.id));
}
