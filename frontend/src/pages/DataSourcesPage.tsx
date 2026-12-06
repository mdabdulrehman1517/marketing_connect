import { useState } from 'react';
import { ArrowRight, CheckCircle2, Info, Link2Off, Plus, SlidersHorizontal, X } from 'lucide-react';
import { DEMO_WORKSPACE, PROVIDER_INTEGRATIONS } from '../data/demoData.ts';
import { demoMetaIntegrationAdapter } from '../services/integrations/metaAdapter.ts';
import type {
  ConnectionMode,
  DemoAdAccount,
  NavigationPageId,
} from '../types/marketing.ts';
import {
  ConnectionStatusBadge,
  ProviderMark,
  StatusBadge,
} from '../components/ui/StatusBadge.tsx';

interface DataSourcesPageProps {
  metaConnectionMode: ConnectionMode;
  selectedAccountIds: string[];
  onSaveDemoAccounts: (accountIds: string[]) => void;
  onDisconnectDemo: () => void;
  onNavigate: (page: NavigationPageId) => void;
}

export function DataSourcesPage({
  metaConnectionMode,
  selectedAccountIds,
  onSaveDemoAccounts,
  onDisconnectDemo,
  onNavigate,
}: DataSourcesPageProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [discoveredAccounts, setDiscoveredAccounts] = useState<readonly DemoAdAccount[]>([]);
  const [draftIds, setDraftIds] = useState<string[]>([]);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(false);

  const isMetaDemoActive =
    metaConnectionMode === 'demo_connected' && selectedAccountIds.length > 0;

  const openAccountModal = async () => {
    setModalOpen(true);
    setIsLoadingAccounts(true);
    const accounts = await demoMetaIntegrationAdapter.discoverAccessibleAccounts();
    setDiscoveredAccounts(accounts);
    setDraftIds(
      selectedAccountIds.length > 0
        ? [...selectedAccountIds]
        : accounts.filter((a) => a.status === 'Active').map((a) => a.id),
    );
    setIsLoadingAccounts(false);
  };

  const toggleDraftAccount = (accountId: string) => {
    setDraftIds((prev) =>
      prev.includes(accountId) ? prev.filter((id) => id !== accountId) : [...prev, accountId],
    );
  };

  const confirmDemoSelection = () => {
    onSaveDemoAccounts(draftIds);
    setModalOpen(false);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Data Sources</h1>
          <p className="page-subtitle">
            Connect your advertising platforms and bring your marketing data together.
          </p>
        </div>

        {isMetaDemoActive && (
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onNavigate('overview')}
          >
            <span>View Overview metrics</span>
            <ArrowRight size={13} />
          </button>
        )}
      </div>

      <div className="context-notice">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Info size={15} />
          <span>
            <strong>Simulation Notice:</strong> Live Meta OAuth 2.0 is not active in this demo
            environment. Connecting Meta Ads uses fictional{' '}
            <strong>{DEMO_WORKSPACE.organizationName}</strong> accounts so you can evaluate account
            selection and reporting workflows safely.
          </span>
        </div>
      </div>

      <div className="integrations-grid">
        {PROVIDER_INTEGRATIONS.map((provider) => {
          const isMeta = provider.id === 'meta_ads';

          return (
            <article
              key={provider.id}
              className={`integration-card ${!isMeta ? 'muted-card' : ''}`}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <ProviderMark provider={provider.id} />
                    <div>
                      <h2 style={{ fontSize: 15, fontWeight: 600 }}>{provider.name}</h2>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {provider.apiVersionLabel}
                      </div>
                    </div>
                  </div>

                  {isMeta ? (
                    <ConnectionStatusBadge
                      mode={isMetaDemoActive ? 'demo_connected' : 'disconnected'}
                    />
                  ) : (
                    <StatusBadge tone="neutral" label="Coming soon" showDot={false} />
                  )}
                </div>

                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {provider.tagline}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {provider.supportedEntities.map((entity) => (
                    <span
                      key={entity}
                      style={{
                        fontSize: 11.5,
                        padding: '2px 8px',
                        borderRadius: 4,
                        background: 'var(--bg-surface-hover)',
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {entity}
                    </span>
                  ))}
                </div>

                {isMeta && isMetaDemoActive && (
                  <div
                    style={{
                      marginTop: 4,
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-surface-subtle)',
                      border: '1px solid var(--border-default)',
                      fontSize: 12.5,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontWeight: 600,
                      }}
                    >
                      <span>Simulated Business Portfolio: {DEMO_WORKSPACE.organizationName}</span>
                      <span style={{ color: 'var(--status-warning-fg)', fontSize: 11.5 }}>
                        Demo mode (No live OAuth token)
                      </span>
                    </div>
                    <div style={{ color: 'var(--text-muted)' }}>
                      {selectedAccountIds.length}{' '}
                      {selectedAccountIds.length === 1
                        ? 'sample ad account'
                        : 'sample ad accounts'}{' '}
                      actively feeding workspace analytics.
                    </div>
                  </div>
                )}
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
                {isMeta ? (
                  isMetaDemoActive ? (
                    <>
                      <button type="button" className="btn btn-sm" onClick={openAccountModal}>
                        <SlidersHorizontal size={13} />
                        <span>Select demo accounts ({selectedAccountIds.length})</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger-outline"
                        onClick={onDisconnectDemo}
                      >
                        <Link2Off size={13} />
                        <span>Disconnect demo</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        Simulated OAuth flow · Sample accounts
                      </span>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={openAccountModal}
                      >
                        <Plus size={14} />
                        <span>Connect Meta Ads (Demo)</span>
                      </button>
                    </>
                  )
                ) : (
                  <>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Scheduled after Meta Ads vertical slice verification
                    </span>
                    <button type="button" className="btn btn-sm" disabled>
                      Coming soon
                    </button>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Meta Demo Account Discovery & Selection Modal */}
      {modalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="meta-modal-title"
        >
          <div className="modal-dialog">
            <div className="modal-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <ProviderMark provider="meta_ads" />
                  <StatusBadge tone="warning" label="Simulated Demo Flow" showDot={false} />
                </div>
                <h2 id="meta-modal-title" style={{ fontSize: 16, fontWeight: 600 }}>
                  Select Meta Advertising Accounts
                </h2>
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                  Choose fictional {DEMO_WORKSPACE.organizationName} accounts to populate FlipHQ
                  dashboards and exports.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={15} />
              </button>
            </div>

            <div className="modal-body">
              {isLoadingAccounts ? (
                <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Loading sample advertising accounts...
                </div>
              ) : (
                discoveredAccounts.map((acc) => {
                  const checked = draftIds.includes(acc.id);
                  return (
                    <label
                      key={acc.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 12,
                        padding: '12px 14px',
                        borderRadius: 'var(--radius-md)',
                        border: `1px solid ${
                          checked ? 'var(--accent-primary)' : 'var(--border-default)'
                        }`,
                        background: checked ? 'var(--bg-surface-selected)' : 'var(--bg-surface)',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleDraftAccount(acc.id)}
                        style={{ marginTop: 3 }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 8,
                          }}
                        >
                          <span style={{ fontWeight: 600, fontSize: 13.5 }}>{acc.name}</span>
                          <StatusBadge
                            tone={acc.status === 'Active' ? 'success' : 'neutral'}
                            label={`${acc.campaignCount} ${
                              acc.campaignCount === 1 ? 'campaign' : 'campaigns'
                            }`}
                            showDot={false}
                          />
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
                          {acc.description}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>
                          Currency: {acc.currency} · Timezone: {acc.timezone} · Sample Account
                        </div>
                      </div>
                    </label>
                  );
                })
              )}

              <div
                style={{
                  fontSize: 12,
                  color: 'var(--text-muted)',
                  padding: '8px 10px',
                  background: 'var(--bg-surface-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                In production, this step follows Meta OAuth 2.0 consent (
                <code>ads_read</code>, <code>read_insights</code>) and queries{' '}
                <code>/me/adaccounts</code>.
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={confirmDemoSelection}
                disabled={draftIds.length === 0}
              >
                <CheckCircle2 size={14} />
                <span>
                  Save Demo Connection ({draftIds.length}{' '}
                  {draftIds.length === 1 ? 'account' : 'accounts'})
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
