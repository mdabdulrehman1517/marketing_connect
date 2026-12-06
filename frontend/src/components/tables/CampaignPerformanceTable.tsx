import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from 'lucide-react';
import { formatCount, formatInr } from '../../services/analyticsService.ts';
import type { AggregatedCampaignRow } from '../../types/marketing.ts';
import { CampaignStatusBadge, ProviderMark } from '../ui/StatusBadge.tsx';

type SortField =
  | 'campaignName'
  | 'status'
  | 'spend'
  | 'impressions'
  | 'clicks'
  | 'leads'
  | 'costPerLead';

interface CampaignPerformanceTableProps {
  campaigns: AggregatedCampaignRow[];
  title?: string;
  subtitle?: string;
  selectedCampaignId?: string | null;
  onSelectCampaign?: (campaign: AggregatedCampaignRow) => void;
  externalSearchQuery?: string;
  onExternalSearchChange?: (q: string) => void;
}

export function CampaignPerformanceTable({
  campaigns,
  title = 'Campaign Performance',
  subtitle = 'Normalized campaign delivery and lead efficiency (Demo dataset · Acme Digital)',
  selectedCampaignId = null,
  onSelectCampaign,
  externalSearchQuery,
  onExternalSearchChange,
}: CampaignPerformanceTableProps) {
  const [internalSearch, setInternalSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('spend');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const searchValue = externalSearchQuery !== undefined ? externalSearchQuery : internalSearch;
  const setSearchValue = onExternalSearchChange ?? setInternalSearch;

  const filteredAndSorted = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    const filtered =
      externalSearchQuery !== undefined || q === ''
        ? campaigns
        : campaigns.filter(
            (c) =>
              c.campaignName.toLowerCase().includes(q) ||
              c.platformLabel.toLowerCase().includes(q) ||
              c.objective.toLowerCase().includes(q),
          );

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'campaignName') {
        cmp = a.campaignName.localeCompare(b.campaignName);
      } else if (sortField === 'status') {
        cmp = a.status.localeCompare(b.status);
      } else if (sortField === 'costPerLead') {
        const aVal = a.costPerLead ?? Number.POSITIVE_INFINITY;
        const bVal = b.costPerLead ?? Number.POSITIVE_INFINITY;
        cmp = aVal - bVal;
      } else {
        cmp = a[sortField] - b[sortField];
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [campaigns, externalSearchQuery, searchValue, sortDir, sortField]);

  const totals = useMemo(() => {
    const spend = filteredAndSorted.reduce((s, r) => s + r.spend, 0);
    const impressions = filteredAndSorted.reduce((s, r) => s + r.impressions, 0);
    const clicks = filteredAndSorted.reduce((s, r) => s + r.clicks, 0);
    const leads = filteredAndSorted.reduce((s, r) => s + r.leads, 0);
    return {
      spend,
      impressions,
      clicks,
      leads,
      cpl: leads > 0 ? spend / leads : null,
    };
  }, [filteredAndSorted]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'campaignName' ? 'asc' : 'desc');
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown size={12} color="var(--text-faint)" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp size={12} color="var(--accent-primary)" />
    ) : (
      <ArrowDown size={12} color="var(--accent-primary)" />
    );
  };

  return (
    <section className="surface-panel">
      <div className="table-toolbar">
        <div>
          <h2 className="panel-title">{title}</h2>
          <p className="panel-subtitle">{subtitle}</p>
        </div>

        <div className="search-input-wrap">
          <Search size={14} className="search-input-icon" />
          <input
            type="search"
            className="search-input"
            placeholder="Search campaigns..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            aria-label="Search campaigns"
          />
        </div>
      </div>

      {filteredAndSorted.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-title">No matching campaigns</div>
          <div className="empty-state-desc">
            {campaigns.length === 0
              ? 'No connected advertising account is currently selected. Connect Meta Ads (Demo) in Data Sources to view campaigns.'
              : `No campaigns matched "${searchValue}". Clear the search filter to see all campaigns.`}
          </div>
          {searchValue && (
            <button type="button" className="btn btn-sm" onClick={() => setSearchValue('')}>
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table tabular-nums">
            <thead>
              <tr>
                <th>
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => toggleSort('campaignName')}
                  >
                    <span>Campaign</span>
                    {renderSortIcon('campaignName')}
                  </button>
                </th>
                <th>Platform</th>
                <th>
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => toggleSort('status')}
                  >
                    <span>Status</span>
                    {renderSortIcon('status')}
                  </button>
                </th>
                <th className="align-right">
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => toggleSort('spend')}
                  >
                    <span>Spend</span>
                    {renderSortIcon('spend')}
                  </button>
                </th>
                <th className="align-right">
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => toggleSort('impressions')}
                  >
                    <span>Impressions</span>
                    {renderSortIcon('impressions')}
                  </button>
                </th>
                <th className="align-right">
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => toggleSort('clicks')}
                  >
                    <span>Clicks</span>
                    {renderSortIcon('clicks')}
                  </button>
                </th>
                <th className="align-right">
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => toggleSort('leads')}
                  >
                    <span>Leads</span>
                    {renderSortIcon('leads')}
                  </button>
                </th>
                <th className="align-right">
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => toggleSort('costPerLead')}
                  >
                    <span>Cost Per Lead</span>
                    {renderSortIcon('costPerLead')}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSorted.map((row) => {
                const isSelected = selectedCampaignId === row.campaignId;
                return (
                  <tr
                    key={row.campaignId}
                    className={`${onSelectCampaign ? 'clickable-row' : ''} ${
                      isSelected ? 'selected-row' : ''
                    }`}
                    onClick={() => onSelectCampaign?.(row)}
                  >
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {row.campaignName}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {row.objective} · {row.accountName}
                      </div>
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <ProviderMark provider={row.platform} />
                        <span>{row.platformLabel}</span>
                      </span>
                    </td>
                    <td>
                      <CampaignStatusBadge status={row.status} />
                    </td>
                    <td className="align-right" style={{ fontWeight: 600 }}>
                      {formatInr(row.spend)}
                    </td>
                    <td className="align-right">{formatCount(row.impressions)}</td>
                    <td className="align-right">{formatCount(row.clicks)}</td>
                    <td className="align-right" style={{ fontWeight: 600 }}>
                      {formatCount(row.leads)}
                    </td>
                    <td className="align-right">
                      {row.costPerLead !== null ? formatInr(row.costPerLead, true) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3}>
                  Total ({filteredAndSorted.length}{' '}
                  {filteredAndSorted.length === 1 ? 'campaign' : 'campaigns'})
                </td>
                <td className="align-right">{formatInr(totals.spend)}</td>
                <td className="align-right">{formatCount(totals.impressions)}</td>
                <td className="align-right">{formatCount(totals.clicks)}</td>
                <td className="align-right">{formatCount(totals.leads)}</td>
                <td className="align-right">
                  {totals.cpl !== null ? formatInr(totals.cpl, true) : '—'}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}
