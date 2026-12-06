import { DEMO_WORKSPACE } from '../data/demoData.ts';
import type {
  ConnectionMode,
  DemoAdAccount,
  NavigationPageId,
  SimulatedSheetExportState,
} from '../types/marketing.ts';
import { ConnectionStatusBadge, StatusBadge } from '../components/ui/StatusBadge.tsx';

interface SettingsPageProps {
  metaConnectionMode: ConnectionMode;
  connectedAccounts: DemoAdAccount[];
  exportState: SimulatedSheetExportState;
  onNavigate: (page: NavigationPageId) => void;
}

export function SettingsPage({
  metaConnectionMode,
  connectedAccounts,
  exportState,
  onNavigate,
}: SettingsPageProps) {
  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Workspace Settings</h1>
          <p className="page-subtitle">
            Organization configuration, reporting conventions, and integration environment status.
          </p>
        </div>
        <StatusBadge tone="neutral" label="Demo workspace" showDot={false} />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 16,
        }}
      >
        <section className="surface-panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Organization Profile</h2>
              <p className="panel-subtitle">Default reporting currency and timezone</p>
            </div>
          </div>
          <div
            className="panel-body"
            style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Organization Name</span>
              <strong>{DEMO_WORKSPACE.organizationName}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Workspace Identifier</span>
              <code>{DEMO_WORKSPACE.organizationSlug}</code>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Reporting Currency</span>
              <strong>INR (₹ — Indian Rupee)</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Reporting Timezone</span>
              <strong>{DEMO_WORKSPACE.timezone}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Attribution Window Convention</span>
              <strong>Account Default (7d click / 1d view)</strong>
            </div>
          </div>
        </section>

        <section className="surface-panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Integration Session Status</h2>
              <p className="panel-subtitle">Transparent summary of simulated vs. live components</p>
            </div>
          </div>
          <div
            className="panel-body"
            style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-muted)' }}>Meta Ads Source</span>
              <ConnectionStatusBadge
                mode={connectedAccounts.length > 0 ? metaConnectionMode : 'disconnected'}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Selected Sample Accounts</span>
              <strong>{connectedAccounts.length}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-muted)' }}>Google Sheets Destination</span>
              <StatusBadge tone="warning" label="Simulated mode" />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Target Worksheet</span>
              <code>{exportState.worksheetName}</code>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Last Simulated Export Check</span>
              <span>
                {exportState.lastSimulatedRunAt
                  ? `${exportState.lastSimulatedRunAt} (${exportState.lastSimulatedRowCount} rows)`
                  : 'Not run in this session'}
              </span>
            </div>

            <div
              style={{
                paddingTop: 10,
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                gap: 8,
              }}
            >
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onNavigate('sources')}
              >
                Manage Sources
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onNavigate('destinations')}
              >
                Configure Sheets
              </button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
