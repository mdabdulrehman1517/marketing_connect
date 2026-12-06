import { useMemo, useState } from 'react';
import { CheckCircle2, Eye, FileSpreadsheet, Info, Play } from 'lucide-react';
import { DEMO_CAMPAIGNS } from '../data/demoData.ts';
import {
  formatCount,
  formatInr,
  type AnalyticsWorkspaceSnapshot,
} from '../services/analyticsService.ts';
import {
  demoGoogleSheetsAdapter,
  type SimulatedExportReceipt,
} from '../services/integrations/sheetsAdapter.ts';
import type {
  ConnectionMode,
  NavigationPageId,
  SheetExportMode,
  SimulatedSheetExportState,
} from '../types/marketing.ts';
import { ProviderMark, StatusBadge } from '../components/ui/StatusBadge.tsx';

interface DestinationsPageProps {
  snapshot: AnalyticsWorkspaceSnapshot;
  metaConnectionMode: ConnectionMode;
  exportState: SimulatedSheetExportState;
  onUpdateExportState: (next: SimulatedSheetExportState) => void;
  onNavigate: (page: NavigationPageId) => void;
}

export function DestinationsPage({
  snapshot,
  metaConnectionMode,
  exportState,
  onUpdateExportState,
  onNavigate,
}: DestinationsPageProps) {
  const sampleSheets = demoGoogleSheetsAdapter.listSampleSpreadsheets();

  const [inputMode, setInputMode] = useState<'preset' | 'custom'>('preset');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(sampleSheets[0].id);
  const [customSheetInput, setCustomSheetInput] = useState<string>(
    'Acme Digital — Executive Board Sheet',
  );
  const [worksheetName, setWorksheetName] = useState<string>(exportState.worksheetName);
  const [granularity, setGranularity] = useState<'campaign_summary' | 'daily_rows'>(
    'campaign_summary',
  );
  const [exportMode, setExportMode] = useState<SheetExportMode>(exportState.exportMode);
  const [receipt, setReceipt] = useState<SimulatedExportReceipt | null>(null);

  const selectedPreset =
    sampleSheets.find((s) => s.id === selectedPresetId) ?? sampleSheets[0];

  const resolvedSpreadsheetName =
    inputMode === 'preset'
      ? selectedPreset.name
      : customSheetInput.trim() || 'Untitled Spreadsheet';

  const campaignNameMap = useMemo(
    () => new Map(DEMO_CAMPAIGNS.map((c) => [c.id, c.name])),
    [],
  );

  const totalRowsToExport =
    granularity === 'campaign_summary'
      ? snapshot.campaigns.length
      : snapshot.filteredDailyRows.length;

  const handleConfirmSimulatedExport = async () => {
    const result = await demoGoogleSheetsAdapter.simulateExport({
      spreadsheetName: resolvedSpreadsheetName,
      worksheetName: worksheetName.trim() || 'Sheet1',
      exportMode,
      rowCount: totalRowsToExport,
    });
    setReceipt(result);
    onUpdateExportState({
      spreadsheetName: result.spreadsheetName,
      spreadsheetId: inputMode === 'preset' ? selectedPreset.id : 'custom_demo_id',
      worksheetName: result.worksheetName,
      exportMode: result.exportMode,
      lastSimulatedRunAt: result.completedAtLabel,
      lastSimulatedRowCount: result.rowCount,
    });
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Destinations</h1>
          <p className="page-subtitle">Send your marketing data where your team needs it.</p>
        </div>
        <StatusBadge tone="warning" label="Demo export flow (Simulated)" />
      </div>

      <div className="context-notice">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Info size={15} />
          <span>
            <strong>Demo Environment:</strong> No live Google account is authorized and no external
            spreadsheet is modified. Confirming an export validates column structure and simulates a
            Google Sheets v4 write.
          </span>
        </div>
      </div>

      {/* Step 1: Destination Selection Card */}
      <section className="surface-panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ProviderMark provider="google_sheets" />
            <div>
              <h2 className="panel-title">1. Google Sheets Destination</h2>
              <p className="panel-subtitle">
                Primary spreadsheet export destination · Ready for Google OAuth 2.0 integration
              </p>
            </div>
          </div>
          <StatusBadge tone="info" label="Selected destination" showDot={false} />
        </div>

        {metaConnectionMode === 'disconnected' || snapshot.campaigns.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-title">Connect a source before configuring an export</div>
            <div className="empty-state-desc">
              No active advertising data is currently loaded. Connect Meta Ads (Demo) in Data
              Sources first so you can preview rows for Google Sheets.
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('sources')}
            >
              Go to Data Sources
            </button>
          </div>
        ) : (
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Steps 2 & 3: Spreadsheet & Worksheet Configuration */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 16,
              }}
            >
              <div
                style={{
                  padding: 16,
                  border: '1px solid var(--border-default)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ fontSize: 13, fontWeight: 600 }}>
                    2. Choose or enter spreadsheet
                  </label>
                  <div className="segmented-control">
                    <button
                      type="button"
                      className={`segment-btn ${inputMode === 'preset' ? 'active' : ''}`}
                      onClick={() => {
                        setInputMode('preset');
                        setWorksheetName(selectedPreset.worksheets[0]);
                      }}
                    >
                      Sample list
                    </button>
                    <button
                      type="button"
                      className={`segment-btn ${inputMode === 'custom' ? 'active' : ''}`}
                      onClick={() => setInputMode('custom')}
                    >
                      Enter name / ID
                    </button>
                  </div>
                </div>

                {inputMode === 'preset' ? (
                  <select
                    aria-label="Sample Google Spreadsheet"
                    className="select-control"
                    value={selectedPresetId}
                    onChange={(e) => {
                      const next = sampleSheets.find((s) => s.id === e.target.value);
                      setSelectedPresetId(e.target.value);
                      if (next) setWorksheetName(next.worksheets[0]);
                      setReceipt(null);
                    }}
                  >
                    {sampleSheets.map((sheet) => (
                      <option key={sheet.id} value={sheet.id}>
                        {sheet.name} (Sample)
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    className="input-control"
                    value={customSheetInput}
                    onChange={(e) => {
                      setCustomSheetInput(e.target.value);
                      setReceipt(null);
                    }}
                    placeholder="Enter spreadsheet title or Google Sheet ID..."
                  />
                )}
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  In production, Google Picker lists spreadsheets authorized under{' '}
                  <code>drive.file</code> scope.
                </div>
              </div>

              <div
                style={{
                  padding: 16,
                  border: '1px solid var(--border-default)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <label htmlFor="ws-select" style={{ fontSize: 13, fontWeight: 600 }}>
                  3. Select worksheet tab
                </label>
                {inputMode === 'preset' ? (
                  <select
                    id="ws-select"
                    className="select-control"
                    value={worksheetName}
                    onChange={(e) => {
                      setWorksheetName(e.target.value);
                      setReceipt(null);
                    }}
                  >
                    {selectedPreset.worksheets.map((ws) => (
                      <option key={ws} value={ws}>
                        {ws}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="ws-select"
                    type="text"
                    className="input-control"
                    value={worksheetName}
                    onChange={(e) => {
                      setWorksheetName(e.target.value);
                      setReceipt(null);
                    }}
                    placeholder="e.g. Meta_November_2026"
                  />
                )}
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  Column headers are written automatically if the target tab is empty.
                </div>
              </div>
            </div>

            {/* Step 4: Live Data Preview */}
            <div
              style={{
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  padding: '10px 14px',
                  background: 'var(--bg-surface-subtle)',
                  borderBottom: '1px solid var(--border-default)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Eye size={15} color="var(--accent-primary)" />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>
                    4. Data Preview ({totalRowsToExport} rows ready)
                  </span>
                </div>

                <div className="segmented-control">
                  <button
                    type="button"
                    className={`segment-btn ${granularity === 'campaign_summary' ? 'active' : ''}`}
                    onClick={() => {
                      setGranularity('campaign_summary');
                      setReceipt(null);
                    }}
                  >
                    Campaign Summary ({snapshot.campaigns.length} rows)
                  </button>
                  <button
                    type="button"
                    className={`segment-btn ${granularity === 'daily_rows' ? 'active' : ''}`}
                    onClick={() => {
                      setGranularity('daily_rows');
                      setReceipt(null);
                    }}
                  >
                    Daily Breakdown ({snapshot.filteredDailyRows.length} rows)
                  </button>
                </div>
              </div>

              <div className="table-scroll">
                {granularity === 'campaign_summary' ? (
                  <table className="data-table tabular-nums">
                    <thead>
                      <tr>
                        <th>Campaign</th>
                        <th>Platform</th>
                        <th>Status</th>
                        <th className="align-right">Spend (INR)</th>
                        <th className="align-right">Impressions</th>
                        <th className="align-right">Clicks</th>
                        <th className="align-right">Leads</th>
                        <th className="align-right">Cost Per Lead</th>
                      </tr>
                    </thead>
                    <tbody>
                      {snapshot.campaigns.map((row) => (
                        <tr key={row.campaignId}>
                          <td style={{ fontWeight: 500 }}>{row.campaignName}</td>
                          <td>{row.platformLabel}</td>
                          <td>{row.status}</td>
                          <td className="align-right">{formatInr(row.spend)}</td>
                          <td className="align-right">{formatCount(row.impressions)}</td>
                          <td className="align-right">{formatCount(row.clicks)}</td>
                          <td className="align-right">{formatCount(row.leads)}</td>
                          <td className="align-right">
                            {row.costPerLead !== null ? formatInr(row.costPerLead, true) : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <table className="data-table tabular-nums">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Campaign</th>
                        <th>Platform</th>
                        <th className="align-right">Spend (INR)</th>
                        <th className="align-right">Impressions</th>
                        <th className="align-right">Clicks</th>
                        <th className="align-right">Leads</th>
                      </tr>
                    </thead>
                    <tbody>
                      {snapshot.filteredDailyRows.slice(0, 6).map((row) => (
                        <tr key={`${row.campaignId}-${row.date}`}>
                          <td>{row.date}</td>
                          <td style={{ fontWeight: 500 }}>
                            {campaignNameMap.get(row.campaignId) ?? row.campaignId}
                          </td>
                          <td>Meta Ads</td>
                          <td className="align-right">{formatInr(row.spend)}</td>
                          <td className="align-right">{formatCount(row.impressions)}</td>
                          <td className="align-right">{formatCount(row.clicks)}</td>
                          <td className="align-right">{formatCount(row.leads)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={7} style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                          Showing first 6 of {snapshot.filteredDailyRows.length} daily normalized
                          rows in preview.
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                )}
              </div>
            </div>

            {/* Steps 5 & 6: Export Mode + Confirm */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 12,
              }}
            >
              {(
                [
                  {
                    id: 'upsert' as const,
                    title: 'Update & Append (Upsert)',
                    desc: 'Updates matching campaign/date rows in place without creating duplicates.',
                  },
                  {
                    id: 'append' as const,
                    title: 'Append Snapshot Rows',
                    desc: 'Adds rows to the bottom of the worksheet as a point-in-time snapshot.',
                  },
                  {
                    id: 'replace_tab' as const,
                    title: 'Replace Worksheet Tab',
                    desc: 'Clears mapped columns on the target tab and writes the fresh dataset.',
                  },
                ] as const
              ).map((option) => {
                const selected = exportMode === option.id;
                return (
                  <label
                    key={option.id}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${
                        selected ? 'var(--accent-primary)' : 'var(--border-default)'
                      }`,
                      background: selected ? 'var(--bg-surface-selected)' : 'var(--bg-surface)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <input
                        type="radio"
                        name="exportMode"
                        checked={selected}
                        onChange={() => {
                          setExportMode(option.id);
                          setReceipt(null);
                        }}
                      />
                      <span style={{ fontWeight: 600, fontSize: 13 }}>5. {option.title}</span>
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', paddingLeft: 22 }}>
                      {option.desc}
                    </span>
                  </label>
                );
              })}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                paddingTop: 6,
                borderTop: '1px solid var(--border-subtle)',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Target: <strong>{resolvedSpreadsheetName}</strong> →{' '}
                <code>{worksheetName || 'Sheet1'}</code> ({totalRowsToExport} rows)
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleConfirmSimulatedExport}
              >
                <Play size={13} />
                <span>6. Confirm Simulated Export</span>
              </button>
            </div>

            {receipt && (
              <div
                role="status"
                style={{
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--status-warning-border)',
                  background: 'var(--status-warning-bg)',
                  color: 'var(--status-warning-fg)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  fontSize: 13,
                }}
              >
                <CheckCircle2 size={17} style={{ marginTop: 2, flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 600 }}>
                    Simulated Export Validated ({receipt.completedAtLabel} · Demo Mode Only)
                  </div>
                  <div style={{ marginTop: 2 }}>
                    Prepared <strong>{receipt.rowCount} rows</strong> for{' '}
                    <strong>{receipt.spreadsheetName}</strong> (tab{' '}
                    <code>{receipt.worksheetName}</code>) using <strong>{receipt.exportMode}</strong>{' '}
                    mode. Because Google OAuth is not yet connected, no live Google Sheet was
                    updated.
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Secondary Planned Destination Note */}
      <section className="surface-panel" style={{ background: 'var(--bg-surface-subtle)' }}>
        <div className="panel-header" style={{ borderBottom: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileSpreadsheet size={18} color="var(--text-muted)" />
            <div>
              <div className="panel-title" style={{ fontSize: 13.5 }}>
                Direct CSV Download Available Today
              </div>
              <div className="panel-subtitle">
                Need a local spreadsheet file during your demo? Visit Reports to download the sample
                Acme Digital CSV directly.
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onNavigate('reports')}
          >
            Open Reports
          </button>
        </div>
      </section>
    </>
  );
}
