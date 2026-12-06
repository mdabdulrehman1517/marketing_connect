export type NavigationPageId =
  | 'overview'
  | 'campaigns'
  | 'sources'
  | 'destinations'
  | 'reports'
  | 'settings';

export type ProviderId = 'meta_ads' | 'google_ads' | 'linkedin_ads' | 'openai_ads';

export type ConnectionMode = 'disconnected' | 'demo_connected' | 'live_connected';

export type CampaignStatus = 'Active' | 'Completed' | 'Paused';

export interface DemoAdAccount {
  id: string;
  externalAccountId: string;
  name: string;
  platform: ProviderId;
  currency: 'INR';
  timezone: string;
  campaignCount: number;
  status: 'Active' | 'Dormant';
  description: string;
}

export interface CampaignMetadata {
  id: string;
  name: string;
  platform: ProviderId;
  platformLabel: string;
  accountId: string;
  accountName: string;
  status: CampaignStatus;
  objective: string;
  audienceSummary: string;
  placements: string;
  dailyBudgetInr: number;
  startDate: string;
  endDate: string;
}

export interface DailyCampaignMetricRow {
  date: string; // YYYY-MM-DD
  campaignId: string;
  platform: ProviderId;
  accountId: string;
  spend: number;
  impressions: number;
  clicks: number;
  leads: number;
  conversions: number;
}

export interface AnalyticsFilterState {
  dateFrom: string;
  dateTo: string;
  platform: 'all' | ProviderId;
  accountId: 'all' | string;
  status?: 'all' | CampaignStatus;
  searchQuery?: string;
}

export interface KpiSummary {
  totalSpend: number;
  totalImpressions: number;
  totalClicks: number;
  totalLeads: number;
  costPerLead: number | null;
  totalConversions: number;
  ctrPercent: number | null;
  clickToLeadPercent: number | null;
  leadToConversionPercent: number | null;
  activeCampaignCount: number;
  dayCount: number;
}

export interface DailyTrendPoint {
  date: string;
  label: string;
  spend: number;
  impressions: number;
  clicks: number;
  leads: number;
  conversions: number;
  costPerLead: number | null;
}

export interface AggregatedCampaignRow {
  campaignId: string;
  campaignName: string;
  platform: ProviderId;
  platformLabel: string;
  accountId: string;
  accountName: string;
  status: CampaignStatus;
  objective: string;
  audienceSummary: string;
  placements: string;
  dailyBudgetInr: number;
  spend: number;
  impressions: number;
  clicks: number;
  leads: number;
  conversions: number;
  costPerLead: number | null;
  ctrPercent: number | null;
  shareOfSpendPercent: number;
  shareOfLeadsPercent: number;
}

export interface PlatformBreakdownRow {
  platform: ProviderId;
  platformLabel: string;
  connectionMode: ConnectionMode;
  campaignCount: number;
  spend: number;
  impressions: number;
  clicks: number;
  leads: number;
  conversions: number;
  costPerLead: number | null;
  shareOfSpendPercent: number;
  shareOfLeadsPercent: number;
}

export interface ProviderIntegrationSpec {
  id: ProviderId;
  name: string;
  shortLabel: string;
  availability: 'available_demo' | 'coming_soon';
  tagline: string;
  supportedEntities: string[];
  apiVersionLabel: string;
}

export type SheetExportMode = 'upsert' | 'append' | 'replace_tab';

export interface SimulatedSheetExportState {
  spreadsheetName: string;
  spreadsheetId: string;
  worksheetName: string;
  exportMode: SheetExportMode;
  lastSimulatedRunAt: string | null;
  lastSimulatedRowCount: number | null;
}

export interface ReportDefinition {
  id: string;
  title: string;
  description: string;
  periodLabel: string;
  dateFrom: string;
  dateTo: string;
  sourcePlatform: string;
  granularity: 'Campaign Summary' | 'Daily Breakdown' | 'Lead Efficiency';
  lastRefreshedLabel: string;
  isDemoData: true;
}
