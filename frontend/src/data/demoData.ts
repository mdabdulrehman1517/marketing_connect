import type {
  CampaignMetadata,
  DailyCampaignMetricRow,
  DemoAdAccount,
  ProviderIntegrationSpec,
  ReportDefinition,
} from '../types/marketing.ts';

export const DEMO_WORKSPACE = {
  organizationName: 'Acme Digital',
  organizationSlug: 'acme-digital',
  industry: 'Business & Marketing Services',
  currency: 'INR' as const,
  timezone: 'India Standard Time (IST)',
  reportingPeriodStart: '2026-11-01',
  reportingPeriodEnd: '2026-11-30',
  reportingPeriodLabel: '1 Nov 2026 – 30 Nov 2026',
  currentUser: {
    name: 'Rohan Mehta',
    role: 'Marketing Manager',
    email: 'rohan@acmedigital.in',
    initials: 'RM',
  },
} as const;

export const PROVIDER_INTEGRATIONS: readonly ProviderIntegrationSpec[] = [
  {
    id: 'meta_ads',
    name: 'Meta Ads',
    shortLabel: 'Meta Ads',
    availability: 'available_demo',
    tagline:
      'Get your Facebook and Instagram ad spend, impressions, clicks, and leads in one place.',
    supportedEntities: ['Ad accounts', 'Campaign results', 'Daily spend & leads'],
    apiVersionLabel: 'Available in demo mode',
  },
  {
    id: 'google_ads',
    name: 'Google Ads',
    shortLabel: 'Google Ads',
    availability: 'coming_soon',
    tagline:
      'See Google Search and YouTube ad spend and leads alongside your social campaigns.',
    supportedEntities: ['Search & YouTube ads', 'Campaign results'],
    apiVersionLabel: 'Coming soon',
  },
  {
    id: 'linkedin_ads',
    name: 'LinkedIn Ads',
    shortLabel: 'LinkedIn Ads',
    availability: 'coming_soon',
    tagline:
      'Track B2B campaign spend, clicks, and lead form submissions from LinkedIn.',
    supportedEntities: ['Company ad accounts', 'Lead form results'],
    apiVersionLabel: 'Coming soon',
  },
  {
    id: 'openai_ads',
    name: 'OpenAI Ads',
    shortLabel: 'OpenAI Ads',
    availability: 'coming_soon',
    tagline:
      'View spend and results from ChatGPT and OpenAI ad placements once access is available.',
    supportedEntities: ['Campaign spend', 'Click & lead results'],
    apiVersionLabel: 'Coming soon',
  },
] as const;

export const DEMO_META_AD_ACCOUNTS: readonly DemoAdAccount[] = [
  {
    id: 'acc_acme_growth',
    externalAccountId: 'act_40829104',
    name: 'Acme Digital — Main Marketing',
    platform: 'meta_ads',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    campaignCount: 2,
    status: 'Active',
    description: 'Runs Summer Sale and Brand Awareness campaigns on Facebook and Instagram.',
  },
  {
    id: 'acc_acme_launch',
    externalAccountId: 'act_40829189',
    name: 'Acme Digital — Product Launch',
    platform: 'meta_ads',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    campaignCount: 1,
    status: 'Active',
    description: 'Dedicated account for November product launch and demo sign-up ads.',
  },
  {
    id: 'acc_acme_sandbox',
    externalAccountId: 'act_40829912',
    name: 'Acme Digital — Test Account',
    platform: 'meta_ads',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    campaignCount: 0,
    status: 'Dormant',
    description: 'Practice account with ₹0 spend in November 2026.',
  },
] as const;

export const DEFAULT_SELECTED_DEMO_ACCOUNT_IDS: readonly string[] = [
  'acc_acme_growth',
  'acc_acme_launch',
] as const;

export const DEMO_CAMPAIGNS: readonly CampaignMetadata[] = [
  {
    id: 'cmp_summer_sale',
    name: 'Summer Sale',
    platform: 'meta_ads',
    platformLabel: 'Meta Ads',
    accountId: 'acc_acme_growth',
    accountName: 'Acme Digital — Main Marketing',
    status: 'Active',
    objective: 'New customer leads',
    audienceSummary: 'People in India (ages 24–45) similar to past customers and website visitors',
    placements: 'Instagram Feed, Instagram Reels, Facebook Feed',
    dailyBudgetInr: 1600,
    startDate: '2026-11-01',
    endDate: '2026-11-30',
  },
  {
    id: 'cmp_brand_awareness',
    name: 'Brand Awareness',
    platform: 'meta_ads',
    platformLabel: 'Meta Ads',
    accountId: 'acc_acme_growth',
    accountName: 'Acme Digital — Main Marketing',
    status: 'Active',
    objective: 'Brand reach',
    audienceSummary: 'Business owners, marketing managers, and founders in major Indian cities',
    placements: 'Instagram Stories, Facebook Video, Facebook Feed',
    dailyBudgetInr: 1250,
    startDate: '2026-11-01',
    endDate: '2026-11-30',
  },
  {
    id: 'cmp_product_launch',
    name: 'Product Launch',
    platform: 'meta_ads',
    platformLabel: 'Meta Ads',
    accountId: 'acc_acme_launch',
    accountName: 'Acme Digital — Product Launch',
    status: 'Active',
    objective: 'Product demo requests',
    audienceSummary: 'Recent website visitors and people interested in business software',
    placements: 'Facebook Feed, Instagram Feed, Carousel ads',
    dailyBudgetInr: 1600,
    startDate: '2026-11-01',
    endDate: '2026-11-30',
  },
] as const;

/**
 * Largest-remainder integer distributor so 30 daily values ALWAYS sum to the exact
 * target total (no rounding drift across KPIs, charts, or tables).
 */
function distributeExactTotal(total: number, weights: readonly number[]): number[] {
  const weightSum = weights.reduce((acc, w) => acc + w, 0);
  const rawQuotas = weights.map((w) => (w / weightSum) * total);
  const floors = rawQuotas.map((q) => Math.floor(q));
  const remainder = total - floors.reduce((acc, v) => acc + v, 0);

  const rankedIndices = rawQuotas
    .map((q, idx) => ({ idx, frac: q - Math.floor(q) }))
    .sort((a, b) => b.frac - a.frac || a.idx - b.idx);

  for (let i = 0; i < remainder; i += 1) {
    floors[rankedIndices[i].idx] += 1;
  }
  return floors;
}

const NOVEMBER_DATES: readonly string[] = Array.from({ length: 30 }, (_, idx) => {
  const day = String(idx + 1).padStart(2, '0');
  return `2026-11-${day}`;
});

const SUMMER_SALE_WEIGHTS = [
  0.86, 0.94, 1.02, 1.06, 1.04, 0.98, 0.84,
  0.88, 1.05, 1.10, 1.08, 1.12, 1.01, 0.87,
  0.90, 1.08, 1.14, 1.16, 1.11, 1.04, 0.91,
  0.95, 1.12, 1.18, 1.22, 1.20, 1.15, 0.96,
  0.99, 1.14,
];

const BRAND_AWARENESS_WEIGHTS = [
  1.04, 1.08, 1.06, 1.02, 0.99, 0.94, 0.91,
  0.96, 1.05, 1.07, 1.03, 1.01, 0.95, 0.90,
  0.93, 1.02, 1.04, 1.06, 1.00, 0.96, 0.89,
  0.92, 1.01, 1.03, 1.05, 1.02, 0.98, 0.92,
  0.95, 1.01,
];

const PRODUCT_LAUNCH_WEIGHTS = [
  0.72, 0.76, 0.82, 0.88, 0.91, 0.85, 0.78,
  0.84, 0.96, 1.04, 1.12, 1.18, 1.06, 0.92,
  0.95, 1.14, 1.22, 1.26, 1.21, 1.12, 0.98,
  1.02, 1.16, 1.20, 1.18, 1.14, 1.08, 0.96,
  1.01, 1.12,
];

function buildCampaignDailySeries(
  campaignId: string,
  accountId: string,
  weights: readonly number[],
  totals: {
    spend: number;
    impressions: number;
    clicks: number;
    leads: number;
    conversions: number;
  },
): DailyCampaignMetricRow[] {
  const spends = distributeExactTotal(totals.spend, weights);
  const impressions = distributeExactTotal(totals.impressions, weights);
  const leadWeights = weights.map((w, i) => w * (1 + ((i % 5) - 2) * 0.035));
  const clickWeights = weights.map((w, i) => w * (1 + ((i % 4) - 1.5) * 0.025));

  const clicks = distributeExactTotal(totals.clicks, clickWeights);
  const leads = distributeExactTotal(totals.leads, leadWeights);
  const conversions = distributeExactTotal(totals.conversions, leadWeights);

  return NOVEMBER_DATES.map((date, idx) => ({
    date,
    campaignId,
    platform: 'meta_ads',
    accountId,
    spend: spends[idx],
    impressions: impressions[idx],
    clicks: clicks[idx],
    leads: leads[idx],
    conversions: conversions[idx],
  }));
}

/**
 * Single centralized source of truth for all Acme Digital demo figures:
 * - Summer Sale:     Spend ₹45,000 | Impressions 480,000 | Clicks 9,200 | Leads 780
 * - Brand Awareness: Spend ₹35,000 | Impressions 600,000 | Clicks 7,200 | Leads 420
 * - Product Launch:  Spend ₹45,000 | Impressions 390,000 | Clicks 8,000 | Leads 640
 * Grand Totals:      Spend ₹1,25,000 | Impressions 1,470,000 | Clicks 24,400 | Leads 1,840 | CPL ₹67.93
 */
export const DEMO_DAILY_METRICS: readonly DailyCampaignMetricRow[] = [
  ...buildCampaignDailySeries('cmp_summer_sale', 'acc_acme_growth', SUMMER_SALE_WEIGHTS, {
    spend: 45_000,
    impressions: 480_000,
    clicks: 9_200,
    leads: 780,
    conversions: 210,
  }),
  ...buildCampaignDailySeries('cmp_brand_awareness', 'acc_acme_growth', BRAND_AWARENESS_WEIGHTS, {
    spend: 35_000,
    impressions: 600_000,
    clicks: 7_200,
    leads: 420,
    conversions: 95,
  }),
  ...buildCampaignDailySeries('cmp_product_launch', 'acc_acme_launch', PRODUCT_LAUNCH_WEIGHTS, {
    spend: 45_000,
    impressions: 390_000,
    clicks: 8_000,
    leads: 640,
    conversions: 175,
  }),
];

export const DEMO_GOOGLE_SPREADSHEETS = [
  {
    id: '1AcmeMktgNov2026ExecBoard991',
    name: 'Acme Digital — Monthly Marketing Report (2026)',
    worksheets: ['Meta_Campaign_Results', 'Daily_Spend_And_Leads', 'Monthly_Summary'],
  },
  {
    id: '1AcmeLeadGenTrackerSheet442',
    name: 'Acme Sales & Marketing — Lead Tracker',
    worksheets: ['November_2026', 'Campaign_Summary'],
  },
] as const;

export const DEMO_REPORTS: readonly ReportDefinition[] = [
  {
    id: 'rpt_nov_campaign_summary',
    title: 'Campaign Results Summary',
    description:
      'One row per campaign with total spend, impressions, clicks, leads, and cost per lead.',
    periodLabel: '1 Nov 2026 – 30 Nov 2026',
    dateFrom: '2026-11-01',
    dateTo: '2026-11-30',
    sourcePlatform: 'Meta Ads (Sample data)',
    granularity: 'Campaign Summary',
    lastRefreshedLabel: 'Includes Spend, Clicks, Leads & Cost per Lead',
    isDemoData: true,
  },
  {
    id: 'rpt_nov_daily_delivery',
    title: 'Daily Spend & Leads Breakdown',
    description:
      'Day-by-day numbers for every active campaign so your team can review daily trends in Excel or Sheets.',
    periodLabel: '1 Nov 2026 – 30 Nov 2026',
    dateFrom: '2026-11-01',
    dateTo: '2026-11-30',
    sourcePlatform: 'Meta Ads (Sample data)',
    granularity: 'Daily Breakdown',
    lastRefreshedLabel: 'Includes Date, Campaign, Spend, Impressions, Clicks & Leads',
    isDemoData: true,
  },
  {
    id: 'rpt_nov_lead_efficiency',
    title: 'Cost per Lead Comparison',
    description:
      'Compares how much each campaign spent to bring in a lead across Summer Sale, Product Launch, and Brand Awareness.',
    periodLabel: '1 Nov 2026 – 30 Nov 2026',
    dateFrom: '2026-11-01',
    dateTo: '2026-11-30',
    sourcePlatform: 'Meta Ads (Sample data)',
    granularity: 'Lead Efficiency',
    lastRefreshedLabel: 'Includes Campaign, Goal, Spend, Leads & Cost per Lead',
    isDemoData: true,
  },
] as const;
