import { useEffect, useMemo, useRef, useState } from 'react';
import '../App.css';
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
import {
  clearDemoPreferences,
  loadDemoPreferences,
  saveDemoPreferences,
} from '../utils/demoStorage.ts';
import { AppShell } from '../components/layout/AppShell.tsx';
import { OverviewPage } from '../pages/OverviewPage.tsx';
import { DataSourcesPage } from '../pages/DataSourcesPage.tsx';
import { CampaignAnalyticsPage } from '../pages/CampaignAnalyticsPage.tsx';
import { DestinationsPage } from '../pages/DestinationsPage.tsx';
import { ReportsPage } from '../pages/ReportsPage.tsx';
import { SettingsPage } from '../pages/SettingsPage.tsx';

export function FlipHQApp() {
  const initialPrefs = useMemo(() => loadDemoPreferences(), []);

  const [activePage, setActivePage] = useState<NavigationPageId>(initialPrefs.activePage);
  const [metaConnectionMode, setMetaConnectionMode] = useState<ConnectionMode>(
    initialPrefs.metaConnectionMode,
  );
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>(
    initialPrefs.selectedAccountIds,
  );
  const [filters, setFilters] = useState<AnalyticsFilterState>(initialPrefs.filters);
  const [sheetExportState, setSheetExportState] = useState<SimulatedSheetExportState>(
    initialPrefs.sheetExportState,
  );

  const [inspectedCampaignId, setInspectedCampaignId] = useState<string | null>(null);
  const [refreshNotice, setRefreshNotice] = useState<string | null>(null);
  const refreshTimerRef = useRef<number | null>(null);

  // Persist non-sensitive demo UI selections across screen navigation and page reloads
  useEffect(() => {
    saveDemoPreferences({
      activePage,
      metaConnectionMode,
      selectedAccountIds,
      filters,
      sheetExportState,
    });
  }, [activePage, filters, metaConnectionMode, selectedAccountIds, sheetExportState]);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const updateFilters = (patch: Partial<AnalyticsFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const showTemporaryNotice = (message: string) => {
    setRefreshNotice(message);
    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
    }
    refreshTimerRef.current = window.setTimeout(() => {
      setRefreshNotice(null);
    }, 4200);
  };

  const handleRefreshSampleData = () => {
    showTemporaryNotice('Sample data refreshed (demo only)');
  };

  const handleResetDemoDefaults = () => {
    const defaults = clearDemoPreferences();
    setActivePage(defaults.activePage);
    setMetaConnectionMode(defaults.metaConnectionMode);
    setSelectedAccountIds(defaults.selectedAccountIds);
    setFilters(defaults.filters);
    setSheetExportState(defaults.sheetExportState);
    setInspectedCampaignId(null);
    showTemporaryNotice('Demo workspace reset to default sample settings');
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
      onRefreshSampleData={handleRefreshSampleData}
      refreshNotice={refreshNotice}
    >
      {activePage === 'overview' && (
        <OverviewPage
          filters={filters}
          onUpdateFilters={updateFilters}
          snapshot={overviewSnapshot}
          connectedAccounts={connectedAccounts}
          metaConnectionMode={metaConnectionMode}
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
          filters={filters}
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
          onResetDemoDefaults={handleResetDemoDefaults}
          onNavigate={setActivePage}
        />
      )}
    </AppShell>
  );
}
