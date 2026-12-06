import type { CampaignStatus, ConnectionMode, ProviderId } from '../../types/marketing.ts';

interface StatusBadgeProps {
  tone: 'success' | 'warning' | 'info' | 'neutral';
  label: string;
  showDot?: boolean;
}

export function StatusBadge({ tone, label, showDot = true }: StatusBadgeProps) {
  return (
    <span className={`badge badge-${tone}`}>
      {showDot && <span className="badge-dot" aria-hidden="true" />}
      {label}
    </span>
  );
}

export function ConnectionStatusBadge({ mode }: { mode: ConnectionMode }) {
  if (mode === 'live_connected') {
    return <StatusBadge tone="success" label="Connected" />;
  }
  if (mode === 'demo_connected') {
    return <StatusBadge tone="warning" label="Demo connection" />;
  }
  return <StatusBadge tone="neutral" label="Not connected" />;
}

export function CampaignStatusBadge({ status }: { status: CampaignStatus }) {
  if (status === 'Active') {
    return <StatusBadge tone="success" label="Active" />;
  }
  if (status === 'Paused') {
    return <StatusBadge tone="warning" label="Paused" />;
  }
  return <StatusBadge tone="neutral" label="Completed" />;
}

export function ProviderMark({ provider }: { provider: ProviderId | 'google_sheets' }) {
  const styles: Record<
    ProviderId | 'google_sheets',
    { bg: string; border: string; color: string; code: string }
  > = {
    meta_ads: { bg: '#eff6ff', border: '#bfdbfe', color: '#1d4ed8', code: 'M' },
    google_ads: { bg: '#fefce8', border: '#fde68a', color: '#a16207', code: 'G' },
    linkedin_ads: { bg: '#f0f9ff', border: '#bae6fd', color: '#0369a1', code: 'in' },
    openai_ads: { bg: '#f3f4f6', border: '#d1d5db', color: '#111827', code: 'AI' },
    google_sheets: { bg: '#ecfdf5', border: '#a7f3d0', color: '#047857', code: 'GS' },
  };
  const spec = styles[provider];

  return (
    <span
      aria-hidden="true"
      style={{
        width: 24,
        height: 24,
        borderRadius: 6,
        backgroundColor: spec.bg,
        border: `1px solid ${spec.border}`,
        color: spec.color,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 11,
        fontWeight: 700,
        flexShrink: 0,
        letterSpacing: '-0.02em',
      }}
    >
      {spec.code}
    </span>
  );
}
