import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  Calendar,
  ChevronsUpDown,
  Database,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  Menu,
  RefreshCw,
  Settings,
  X,
} from 'lucide-react';
import { DATE_RANGE_PRESETS, NAVIGATION_ITEMS } from '../../app/navigation.ts';
import { DEMO_WORKSPACE } from '../../data/demoData.ts';
import type { ConnectionMode, NavigationPageId } from '../../types/marketing.ts';
import { ConnectionStatusBadge } from '../ui/StatusBadge.tsx';

interface AppShellProps {
  activePage: NavigationPageId;
  onNavigate: (page: NavigationPageId) => void;
  metaConnectionMode: ConnectionMode;
  selectedAccountCount: number;
  dateFrom: string;
  dateTo: string;
  onDateRangeChange: (dateFrom: string, dateTo: string) => void;
  onRefreshData: () => void;
  lastRefreshedTime: string;
  children: ReactNode;
}

const NAV_ICONS: Record<NavigationPageId, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  campaigns: BarChart3,
  sources: Database,
  destinations: FileSpreadsheet,
  reports: FileText,
  settings: Settings,
};

export function AppShell({
  activePage,
  onNavigate,
  metaConnectionMode,
  selectedAccountCount,
  dateFrom,
  dateTo,
  onDateRangeChange,
  onRefreshData,
  lastRefreshedTime,
  children,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const currentNav =
    NAVIGATION_ITEMS.find((item) => item.id === activePage) ?? NAVIGATION_ITEMS[0];
  const showDateSelectorInTopbar =
    activePage === 'overview' || activePage === 'campaigns' || activePage === 'reports';

  const activePreset =
    DATE_RANGE_PRESETS.find((p) => p.dateFrom === dateFrom && p.dateTo === dateTo)?.id ??
    'custom';

  const handleSelectNav = (page: NavigationPageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  const handleRefreshClick = () => {
    setIsRefreshing(true);
    onRefreshData();
    window.setTimeout(() => setIsRefreshing(false), 320);
  };

  const workspaceItems = NAVIGATION_ITEMS.filter((item) => item.section === 'WORKSPACE');
  const managementItems = NAVIGATION_ITEMS.filter((item) => item.section === 'MANAGEMENT');

  return (
    <div className="app-shell">
      {mobileOpen && (
        <div
          className="sidebar-mobile-overlay"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`} aria-label="Primary Sidebar">
        <div className="sidebar-brand-row">
          <div className="brand-mark">
            <span className="brand-logo-box">F</span>
            <span className="brand-title">FlipHQ</span>
            <span className="brand-stage-tag">DEMO</span>
          </div>
          {mobileOpen && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <button
          type="button"
          className="workspace-switcher"
          onClick={() => handleSelectNav('sources')}
          title="Manage workspace ad accounts"
        >
          <span className="workspace-avatar">AD</span>
          <span className="workspace-meta">
            <div className="workspace-name">{DEMO_WORKSPACE.organizationName}</div>
            <div className="workspace-sub">
              {metaConnectionMode === 'disconnected' || selectedAccountCount === 0
                ? 'No active ad account'
                : `${selectedAccountCount} demo ${selectedAccountCount === 1 ? 'account' : 'accounts'} · INR`}
            </div>
          </span>
          <ChevronsUpDown size={14} color="var(--text-faint)" />
        </button>

        <nav className="sidebar-nav">
          <div>
            <div className="nav-group-label">WORKSPACE</div>
            <ul className="nav-list">
              {workspaceItems.map((item) => {
                const Icon = NAV_ICONS[item.id];
                const isActive = activePage === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`nav-item-btn ${isActive ? 'active' : ''}`}
                      onClick={() => handleSelectNav(item.id)}
                    >
                      <span className="nav-item-left">
                        <Icon size={16} strokeWidth={isActive ? 2.2 : 1.85} />
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'sources' && (
                        <span className="nav-count-pill">
                          {metaConnectionMode === 'disconnected' ? '0/4' : '1/4'}
                        </span>
                      )}
                      {item.id === 'destinations' && (
                        <span className="nav-count-pill">Sheets</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <div className="nav-group-label">MANAGEMENT</div>
            <ul className="nav-list">
              {managementItems.map((item) => {
                const Icon = NAV_ICONS[item.id];
                const isActive = activePage === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`nav-item-btn ${isActive ? 'active' : ''}`}
                      onClick={() => handleSelectNav(item.id)}
                    >
                      <span className="nav-item-left">
                        <Icon size={16} strokeWidth={isActive ? 2.2 : 1.85} />
                        <span>{item.label}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className="sidebar-footer">
          <span className="user-avatar">{DEMO_WORKSPACE.currentUser.initials}</span>
          <div className="user-meta">
            <div className="user-name">{DEMO_WORKSPACE.currentUser.name}</div>
            <div className="user-role">{DEMO_WORKSPACE.currentUser.role}</div>
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={17} />
            </button>
            <div className="breadcrumb">
              <span>{DEMO_WORKSPACE.organizationName}</span>
              <span aria-hidden="true">/</span>
              <span className="breadcrumb-current">{currentNav.pageTitle}</span>
            </div>
          </div>

          <div className="topbar-right">
            <ConnectionStatusBadge
              mode={selectedAccountCount > 0 ? metaConnectionMode : 'disconnected'}
            />

            {showDateSelectorInTopbar && (
              <div className="filter-field topbar-date-preset">
                <Calendar size={14} color="var(--text-muted)" />
                <select
                  aria-label="Reporting date range preset"
                  className="select-control"
                  style={{ height: 30, fontSize: 12.5 }}
                  value={activePreset}
                  onChange={(e) => {
                    const preset = DATE_RANGE_PRESETS.find((p) => p.id === e.target.value);
                    if (preset) {
                      onDateRangeChange(preset.dateFrom, preset.dateTo);
                    }
                  }}
                >
                  {DATE_RANGE_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.label}
                    </option>
                  ))}
                  {activePreset === 'custom' && (
                    <option value="custom">
                      {dateFrom} to {dateTo} (Custom)
                    </option>
                  )}
                </select>
              </div>
            )}

            <button
              type="button"
              className="btn btn-sm"
              onClick={handleRefreshClick}
              title={`Demo data snapshot refreshed at ${lastRefreshedTime}`}
            >
              <RefreshCw
                size={13}
                style={{
                  transition: 'transform 0.3s ease',
                  transform: isRefreshing ? 'rotate(180deg)' : 'none',
                }}
              />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        <main className="page-container">{children}</main>
      </div>
    </div>
  );
}
