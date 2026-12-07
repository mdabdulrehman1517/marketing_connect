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

const MODE_LABELS: Record<SheetExportMode, string> = {
  upsert: 'Update existing rows & add new ones',
  append: 'Add new rows at the bottom',
  replace_tab: 'Replace entire worksheet tab',
};

export function DestinationsPage({
  snapshot,
  metaConnectionMode,
  exportState,
  onUpdateExportState,
  onNavigate,
}: DestinationsPageProps) {
  const sampleSheets = demoGoogleSheetsAdapter.listSampleSpreadsheets();

  const initialPreset =
    sampleSheets.find((s) => s.id === exportState.spreadsheetId) ?? sampleSheets[0];

  const [inputMode, setInputMode] = useState<'preset' | 'custom'>(
    exportState.spreadsheetId === 'custom_demo_id' ? 'custom' : 'preset',
  );
  const [selectedPresetId, setSelectedPresetId] = useState<string>(initialPreset.id);
  const [customSheetInput, setCustomSheetInput] = useState<string>(
    exportState.spreadsheetId === 'custom_demo_id'
      ? exportState.spreadsheetName
      : 'Acme Digital — Leadership Marketing Sheet',
  );
  const [worksheetName, setWorksheetName] = useState<string>(
    exportState.spreadsheetId !== 'custom_demo_id' &&
      (initialPreset.worksheets as readonly string[]).includes(exportState.worksheetName)
      ? exportState.worksheetName
      : initialPreset.worksheets[0],
  );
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

  const includedColumnsLabel =
    granularity === 'campaign_summary'
      ? 'Campaign, Platform, Status, Spend (₹), Impressions, Clicks, Leads, Cost per Lead'
      : 'Date, Campaign, Platform, Spend (₹), Impressions, Clicks, Leads';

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
          <p className="page-subtitle">
            Send your campaign results to Google Sheets so your team can review and share them.
          </p>
        </div>
        <StatusBadge tone="warning" label="Simulated Google Sheets flow" />
      </div>

      <div className="context-notice">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Info size={15} aria-hidden="true" />
          <span>
            <strong>Demo Mode:</strong> This preview lets you test the Google Sheets setup step by
            step. Confirming below is a simulation and <strong>does not modify any real Google Sheet</strong>.
          </span>
        </div>
      </div>

      <section className="surface-panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ProviderMark provider="google_sheets" />
            <div>
              <h2 className="panel-title">Send Data to Google Sheets</h2>
              <p className="panel-subtitle">
                Choose a spreadsheet and tab, preview the exact rows, and confirm
              </p>
            </div>
          </div>
          <StatusBadge tone="info" label={`${totalRowsToExport} rows selected`} showDot={false} />
        </div>

        {metaConnectionMode === 'disconnected' || snapshot.campaigns.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-title">Connect an ad account first</div>
            <div className="empty-state-desc">
              No campaign results are currently loaded. Connect Meta Ads (Demo) on the Data Sources
              screen so you have rows ready to preview.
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
            {/* 1. Spreadsheet & 2. Worksheet */}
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <label htmlFor="sheet-select" style={{ fontSize: 13, fontWeight: 600 }}>
                    1. Which spreadsheet?
                  </label>
                  <div className="segmented-control">
                    <button
                      type="button"
                      className={`segment-btn ${inputMode === 'preset' ? 'active' : ''}`}
                      onClick={() => {
                        setInputMode('preset');
                        setWorksheetName(selectedPreset.worksheets[0]);
                        setReceipt(null);
                      }}
                    >
                      Sample sheets
                    </button>
                    <button
                      type="button"
                      className={`segment-btn ${inputMode === 'custom' ? 'active' : ''}`}
                      onClick={() => {
                        setInputMode('custom');
                        setReceipt(null);
                      }}
                    >
                      Type a name
                    </button>
                  </div>
                </div>

                {inputMode === 'preset' ? (
                  <select
                    id="sheet-select"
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
                    id="sheet-select"
                    type="text"
                    className="input-control"
                    value={customSheetInput}
                    onChange={(e) => {
                      setCustomSheetInput(e.target.value);
                      setReceipt(null);
                    }}
                    placeholder="Enter spreadsheet name..."
                  />
                )}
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
                  2. Which worksheet tab?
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
                    placeholder="e.g. November_Results"
                  />
                )}
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Column headings are added automatically on the first row.
                </div>
              </div>
            </div>

            {/* 3. Preview Data & Row Count */}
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
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Eye size={15} color="var(--accent-primary)" aria-hidden="true" />
                    <span style={{ fontSize: 13, fontWeight: 600 }}>
                      3. Preview what will be sent ({totalRowsToExport} rows)
                    </span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    Columns included: {includedColumnsLabel}
                  </div>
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
                        <th className="align-right">Spend</th>
                        <th className="align-right">Impressions</th>
                        <th className="align-right">Clicks</th>
                        <th className="align-right">Leads</th>
                        <th className="align-right">Cost per Lead</th>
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
                        <th className="align-right">Spend</th>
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
                          Showing first 6 of {snapshot.filteredDailyRows.length} daily rows.
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                )}
              </div>
            </div>

            {/* 4. How rows should be written */}
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
                4. How should rows be updated when you send again?
              </div>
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
                      title: 'Update existing & add new (Recommended)',
                      desc: 'Updates matching campaign/date rows in place so you never get duplicates.',
                    },
                    {
                      id: 'append' as const,
                      title: 'Add new rows at the bottom',
                      desc: 'Keeps earlier rows as they are and adds this batch underneath.',
                    },
                    {
                      id: 'replace_tab' as const,
                      title: 'Replace entire worksheet tab',
                      desc: 'Clears previous rows in this tab and writes only this fresh set.',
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
                        <span style={{ fontWeight: 600, fontSize: 13 }}>{option.title}</span>
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', paddingLeft: 22 }}>
                        {option.desc}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 5. Clear Summary Before Confirming */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '12px 14px',
                background: 'var(--bg-surface-subtle)',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-md)',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                <div>
                  <strong>Ready to simulate:</strong> Sending{' '}
                  <strong>{totalRowsToExport} rows</strong> to{' '}
                  <strong>{resolvedSpreadsheetName}</strong> → tab{' '}
                  <code>{worksheetName || 'Sheet1'}</code>
                </div>
                <div style={{ color: 'var(--text-muted)', marginTop: 2 }}>
                  Method: {MODE_LABELS[exportMode]} · Simulation only (no real Google Sheet is
                  changed)
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleConfirmSimulatedExport}
              >
                <Play size={13} aria-hidden="true" />
                <span>Confirm Simulated Export</span>
              </button>
            </div>

            {receipt && (
              <div
                role="status"
                aria-live="polite"
                style={{
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--status-success-border)',
                  background: 'var(--status-success-bg)',
                  color: 'var(--status-success-fg)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  fontSize: 13,
                }}
              >
                <CheckCircle2 size={17} style={{ marginTop: 2, flexShrink: 0 }} aria-hidden="true" />
                <div>
                  <div style={{ fontWeight: 600 }}>
                    Simulated Export Completed at {receipt.completedAtLabel} (Demo Mode)
                  </div>
                  <div style={{ marginTop: 2 }}>
                    Checked <strong>{receipt.rowCount} rows</strong> for{' '}
                    <strong>{receipt.spreadsheetName}</strong> (worksheet{' '}
                    <code>{receipt.worksheetName}</code>) using{' '}
                    <strong>{MODE_LABELS[receipt.exportMode]}</strong>. Because this is a demo
                    simulation, no live Google Sheet was modified.
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <section className="surface-panel" style={{ background: 'var(--bg-surface-subtle)' }}>
        <div className="panel-header" style={{ borderBottom: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileSpreadsheet size={18} color="var(--text-muted)" aria-hidden="true" />
            <div>
              <div className="panel-title" style={{ fontSize: 13.5 }}>
                Want a real file you can open in Excel right now?
              </div>
              <div className="panel-subtitle">
                Go to Reports to download a clean CSV file of these results onto your computer.
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onNavigate('reports')}
          >
            Go to Reports
          </button>
        </div>
      </section>
    </>
  );
}
