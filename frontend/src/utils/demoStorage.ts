import { DEFAULT_SELECTED_DEMO_ACCOUNT_IDS, DEMO_META_AD_ACCOUNTS } from '../data/demoData.ts';
import type {
  AnalyticsFilterState,
  ConnectionMode,
  NavigationPageId,
  SimulatedSheetExportState,
} from '../types/marketing.ts';

const DEMO_STORAGE_KEY = 'fliphq_demo_preferences_v1';

const VALID_PAGES: ReadonlySet<NavigationPageId> = new Set([
  'overview',
  'campaigns',
  'sources',
  'destinations',
  'reports',
  'settings',
]);

const VALID_ACCOUNT_IDS: ReadonlySet<string> = new Set(
  DEMO_META_AD_ACCOUNTS.map((a) => a.id),
);

export interface PersistedDemoPreferences {
  activePage: NavigationPageId;
  metaConnectionMode: ConnectionMode;
  selectedAccountIds: string[];
  filters: AnalyticsFilterState;
  sheetExportState: SimulatedSheetExportState;
}

export function getDefaultDemoPreferences(): PersistedDemoPreferences {
  return {
    activePage: 'overview',
    metaConnectionMode: 'demo_connected',
    selectedAccountIds: [...DEFAULT_SELECTED_DEMO_ACCOUNT_IDS],
    filters: {
      dateFrom: '2026-11-01',
      dateTo: '2026-11-30',
      platform: 'all',
      accountId: 'all',
      status: 'all',
      searchQuery: '',
    },
    sheetExportState: {
      spreadsheetName: 'Acme Digital — Monthly Marketing Report (2026)',
      spreadsheetId: '1AcmeMktgNov2026ExecBoard991',
      worksheetName: 'Meta_Campaign_Results',
      exportMode: 'upsert',
      lastSimulatedRunAt: null,
      lastSimulatedRowCount: null,
    },
  };
}

/**
 * Loads non-sensitive demo UI selections from localStorage.
 * Never stores OAuth tokens, API keys, or personal credentials.
 */
export function loadDemoPreferences(): PersistedDemoPreferences {
  const defaults = getDefaultDemoPreferences();
  if (typeof window === 'undefined' || !window.localStorage) {
    return defaults;
  }

  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedDemoPreferences>;

    const activePage =
      parsed.activePage && VALID_PAGES.has(parsed.activePage)
        ? parsed.activePage
        : defaults.activePage;

    const metaConnectionMode: ConnectionMode =
      parsed.metaConnectionMode === 'disconnected' ||
      parsed.metaConnectionMode === 'demo_connected'
        ? parsed.metaConnectionMode
        : defaults.metaConnectionMode;

    const selectedAccountIds = Array.isArray(parsed.selectedAccountIds)
      ? parsed.selectedAccountIds.filter(
          (id): id is string => typeof id === 'string' && VALID_ACCOUNT_IDS.has(id),
        )
      : defaults.selectedAccountIds;

    const dateFrom =
      typeof parsed.filters?.dateFrom === 'string' &&
      parsed.filters.dateFrom >= '2026-11-01' &&
      parsed.filters.dateFrom <= '2026-11-30'
        ? parsed.filters.dateFrom
        : defaults.filters.dateFrom;

    const dateTo =
      typeof parsed.filters?.dateTo === 'string' &&
      parsed.filters.dateTo >= dateFrom &&
      parsed.filters.dateTo <= '2026-11-30'
        ? parsed.filters.dateTo
        : defaults.filters.dateTo;

    return {
      activePage,
      metaConnectionMode,
      selectedAccountIds,
      filters: {
        dateFrom,
        dateTo,
        platform: parsed.filters?.platform === 'meta_ads' ? 'meta_ads' : 'all',
        accountId:
          typeof parsed.filters?.accountId === 'string' &&
          (parsed.filters.accountId === 'all' ||
            VALID_ACCOUNT_IDS.has(parsed.filters.accountId))
            ? parsed.filters.accountId
            : 'all',
        status:
          parsed.filters?.status === 'Active' ||
          parsed.filters?.status === 'Paused' ||
          parsed.filters?.status === 'Completed'
            ? parsed.filters.status
            : 'all',
        searchQuery:
          typeof parsed.filters?.searchQuery === 'string'
            ? parsed.filters.searchQuery
            : '',
      },
      sheetExportState: {
        spreadsheetName:
          typeof parsed.sheetExportState?.spreadsheetName === 'string'
            ? parsed.sheetExportState.spreadsheetName
            : defaults.sheetExportState.spreadsheetName,
        spreadsheetId:
          typeof parsed.sheetExportState?.spreadsheetId === 'string'
            ? parsed.sheetExportState.spreadsheetId
            : defaults.sheetExportState.spreadsheetId,
        worksheetName:
          typeof parsed.sheetExportState?.worksheetName === 'string'
            ? parsed.sheetExportState.worksheetName
            : defaults.sheetExportState.worksheetName,
        exportMode:
          parsed.sheetExportState?.exportMode === 'append' ||
          parsed.sheetExportState?.exportMode === 'replace_tab' ||
          parsed.sheetExportState?.exportMode === 'upsert'
            ? parsed.sheetExportState.exportMode
            : 'upsert',
        lastSimulatedRunAt:
          typeof parsed.sheetExportState?.lastSimulatedRunAt === 'string'
            ? parsed.sheetExportState.lastSimulatedRunAt
            : null,
        lastSimulatedRowCount:
          typeof parsed.sheetExportState?.lastSimulatedRowCount === 'number'
            ? parsed.sheetExportState.lastSimulatedRowCount
            : null,
      },
    };
  } catch {
    return defaults;
  }
}

export function saveDemoPreferences(prefs: PersistedDemoPreferences): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export function clearDemoPreferences(): PersistedDemoPreferences {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.removeItem(DEMO_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return getDefaultDemoPreferences();
}
