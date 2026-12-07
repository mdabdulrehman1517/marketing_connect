import { RotateCcw } from 'lucide-react';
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
  onResetDemoDefaults: () => void;
  onNavigate: (page: NavigationPageId) => void;
}

export function SettingsPage({
  metaConnectionMode,
  connectedAccounts,
  exportState,
  onResetDemoDefaults,
  onNavigate,
}: SettingsPageProps) {
  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Settings</h1>
          <p className="page-subtitle">
            Company details, currency preferences, and demo session controls.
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
              <h2 className="panel-title">Company Details</h2>
              <p className="panel-subtitle">Used across charts, tables, and CSV downloads</p>
            </div>
          </div>
          <div
            className="panel-body"
            style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Company Name</span>
              <strong>{DEMO_WORKSPACE.organizationName}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Signed-in Member</span>
              <strong>
                {DEMO_WORKSPACE.currentUser.name} ({DEMO_WORKSPACE.currentUser.role})
              </strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Currency</span>
              <strong>Indian Rupee (₹ INR)</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Time Zone</span>
              <strong>{DEMO_WORKSPACE.timezone}</strong>
            </div>
          </div>
        </section>

        <section className="surface-panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Connected Accounts &amp; Demo Controls</h2>
              <p className="panel-subtitle">
                Your filter and account choices are saved automatically in this browser
              </p>
            </div>
          </div>
          <div
            className="panel-body"
            style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-muted)' }}>Meta Ads</span>
              <ConnectionStatusBadge
                mode={connectedAccounts.length > 0 ? metaConnectionMode : 'disconnected'}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Selected Sample Accounts</span>
              <strong>{connectedAccounts.length}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-muted)' }}>Google Sheets</span>
              <StatusBadge tone="warning" label="Simulated mode" />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Last Simulated Export</span>
              <span>
                {exportState.lastSimulatedRunAt
                  ? `${exportState.lastSimulatedRunAt} (${exportState.lastSimulatedRowCount} rows)`
                  : 'None in this session'}
              </span>
            </div>

            <div
              style={{
                paddingTop: 12,
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onNavigate('sources')}
                >
                  Data Sources
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onNavigate('destinations')}
                >
                  Google Sheets
                </button>
              </div>

              <button
                type="button"
                className="btn btn-sm"
                onClick={onResetDemoDefaults}
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Reset demo to defaults</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
