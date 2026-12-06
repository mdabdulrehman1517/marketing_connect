import { useMemo, useState } from 'react';
import '../App.css';
import { DEFAULT_SELECTED_DEMO_ACCOUNT_IDS } from '../data/demoData.ts';
import {
  getAccessibleDemoAccounts,
  queryWorkspaceAnalytics,
} from '../services/analyticsService.ts';
import type {
  AggregatedCampaignRow,
  AnalyticsFilterState,
  ConnectionMode,
  NavigationPageId,
  SimulatedSheetExportState,
} from '../types/marketing.ts';
import { AppShell } from '../components/layout/AppShell.tsx';
import { OverviewPage } from '../pages/OverviewPage.tsx';
import { DataSourcesPage } from '../pages/DataSourcesPage.tsx';
import { CampaignAnalyticsPage } from '../pages/CampaignAnalyticsPage.tsx';
import { DestinationsPage } from '../pages/DestinationsPage.tsx';
import { ReportsPage } from '../pages/ReportsPage.tsx';
import { SettingsPage } from '../pages/SettingsPage.tsx';

export function FlipHQApp() {
  const [activePage, setActivePage] = useState<NavigationPageId>('overview');
  const [metaConnectionMode, setMetaConnectionMode] =
    useState<ConnectionMode>('demo_connected');
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([
    ...DEFAULT_SELECTED_DEMO_ACCOUNT_IDS,
  ]);

  const [filters, setFilters] = useState<AnalyticsFilterState>({
    dateFrom: '2026-11-01',
    dateTo: '2026-11-30',
    platform: 'all',
    accountId: 'all',
    status: 'all',
    searchQuery: '',
  });

  const [inspectedCampaignId, setInspectedCampaignId] = useState<string | null>(null);
  const [lastRefreshedTime, setLastRefreshedTime] = useState<string>('21:10 IST');

  const [sheetExportState, setSheetExportState] = useState<SimulatedSheetExportState>({
    spreadsheetName: 'Acme Digital — Monthly Marketing Scorecard (FY26)',
    spreadsheetId: '1AcmeMktgNov2026ExecBoard991',
    worksheetName: 'Meta_Campaign_Performance',
    exportMode: 'upsert',
    lastSimulatedRunAt: null,
    lastSimulatedRowCount: null,
  });

  const updateFilters = (patch: Partial<AnalyticsFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleRefreshData = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    setLastRefreshedTime(`${hh}:${mm}:${ss}`);
  };

  const connectedAccounts = useMemo(
    () =>
      metaConnectionMode === 'disconnected'
        ? []
        : getAccessibleDemoAccounts(selectedAccountIds),
    [metaConnectionMode, selectedAccountIds],
  );

  const overviewSnapshot = useMemo(
    () =>
      queryWorkspaceAnalytics(
        {
          dateFrom: filters.dateFrom,
          dateTo: filters.dateTo,
          platform: filters.platform,
          accountId: filters.accountId,
        },
        metaConnectionMode,
        selectedAccountIds,
      ),
    [
      filters.accountId,
      filters.dateFrom,
      filters.dateTo,
      filters.platform,
      metaConnectionMode,
      selectedAccountIds,
    ],
  );

  const handleInspectCampaignFromOverview = (campaign: AggregatedCampaignRow) => {
    setInspectedCampaignId(campaign.campaignId);
    setActivePage('campaigns');
  };

  const handleSaveMetaDemoAccounts = (accountIds: string[]) => {
    if (accountIds.length === 0) {
      setMetaConnectionMode('disconnected');
      setSelectedAccountIds([]);
      setFilters((prev) => ({ ...prev, accountId: 'all' }));
      return;
    }
    setSelectedAccountIds(accountIds);
    setMetaConnectionMode('demo_connected');
    if (filters.accountId !== 'all' && !accountIds.includes(filters.accountId)) {
      setFilters((prev) => ({ ...prev, accountId: 'all' }));
    }
  };

  const handleDisconnectMetaDemo = () => {
    setMetaConnectionMode('disconnected');
    setSelectedAccountIds([]);
    setFilters((prev) => ({ ...prev, accountId: 'all' }));
  };

  return (
    <AppShell
      activePage={activePage}
      onNavigate={setActivePage}
      metaConnectionMode={metaConnectionMode}
      selectedAccountCount={connectedAccounts.length}
      dateFrom={filters.dateFrom}
      dateTo={filters.dateTo}
      onDateRangeChange={(dateFrom, dateTo) => updateFilters({ dateFrom, dateTo })}
      onRefreshData={handleRefreshData}
      lastRefreshedTime={lastRefreshedTime}
    >
      {activePage === 'overview' && (
        <OverviewPage
          filters={filters}
          onUpdateFilters={updateFilters}
          snapshot={overviewSnapshot}
          connectedAccounts={connectedAccounts}
          metaConnectionMode={metaConnectionMode}
          onRefresh={handleRefreshData}
          onNavigate={setActivePage}
          onInspectCampaign={handleInspectCampaignFromOverview}
        />
      )}

      {activePage === 'sources' && (
        <DataSourcesPage
          metaConnectionMode={metaConnectionMode}
          selectedAccountIds={selectedAccountIds}
          onSaveDemoAccounts={handleSaveMetaDemoAccounts}
          onDisconnectDemo={handleDisconnectMetaDemo}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'campaigns' && (
        <CampaignAnalyticsPage
          filters={filters}
          onUpdateFilters={updateFilters}
          metaConnectionMode={metaConnectionMode}
          selectedAccountIds={selectedAccountIds}
          connectedAccounts={connectedAccounts}
          inspectedCampaignId={inspectedCampaignId}
          onInspectCampaignId={setInspectedCampaignId}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'destinations' && (
        <DestinationsPage
          snapshot={overviewSnapshot}
          metaConnectionMode={metaConnectionMode}
          exportState={sheetExportState}
          onUpdateExportState={setSheetExportState}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'reports' && (
        <ReportsPage
          snapshot={overviewSnapshot}
          metaConnectionMode={metaConnectionMode}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'settings' && (
        <SettingsPage
          metaConnectionMode={metaConnectionMode}
          connectedAccounts={connectedAccounts}
          exportState={sheetExportState}
          onNavigate={setActivePage}
        />
      )}
    </AppShell>
  );
}
