import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronRight, Search } from 'lucide-react';
import {
  filterAndSortCampaigns,
  formatCount,
  formatInr,
  type CampaignSortField,
  type SortDirection,
} from '../../services/analyticsService.ts';
import type { AggregatedCampaignRow } from '../../types/marketing.ts';
import { CampaignStatusBadge, ProviderMark } from '../ui/StatusBadge.tsx';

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
  title = 'Campaign Results',
  subtitle = 'Compare spend, leads, and cost per lead for each campaign',
  selectedCampaignId = null,
  onSelectCampaign,
  externalSearchQuery,
  onExternalSearchChange,
}: CampaignPerformanceTableProps) {
  const [internalSearch, setInternalSearch] = useState('');
  const [sortField, setSortField] = useState<CampaignSortField>('leads');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');

  const searchValue = externalSearchQuery !== undefined ? externalSearchQuery : internalSearch;
  const setSearchValue = onExternalSearchChange ?? setInternalSearch;

  const filteredAndSorted = useMemo(
    () =>
      filterAndSortCampaigns(
        campaigns,
        externalSearchQuery !== undefined ? '' : searchValue,
        sortField,
        sortDir,
      ),
    [campaigns, externalSearchQuery, searchValue, sortDir, sortField],
  );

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

  const toggleSort = (field: CampaignSortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'campaignName' || field === 'costPerLead' ? 'asc' : 'desc');
    }
  };

  const getAriaSort = (field: CampaignSortField): 'ascending' | 'descending' | 'none' => {
    if (sortField !== field) return 'none';
    return sortDir === 'asc' ? 'ascending' : 'descending';
  };

  const renderSortIcon = (field: CampaignSortField) => {
    if (sortField !== field) {
      return <ArrowUpDown size={12} color="var(--text-faint)" aria-hidden="true" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp size={12} color="var(--accent-primary)" aria-hidden="true" />
    ) : (
      <ArrowDown size={12} color="var(--accent-primary)" aria-hidden="true" />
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
          <Search size={14} className="search-input-icon" aria-hidden="true" />
          <input
            type="search"
            className="search-input"
            placeholder="Search by campaign name..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            aria-label="Search campaigns by name"
          />
        </div>
      </div>

      {filteredAndSorted.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-title">No campaigns match your search</div>
          <div className="empty-state-desc">
            {campaigns.length === 0
              ? 'No ad account is currently selected. Connect Meta Ads (Demo) on the Data Sources screen to view campaigns.'
              : `No campaign matched "${searchValue}". Clear the search box to show all campaigns.`}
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
                <th aria-sort={getAriaSort('campaignName')}>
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
                <th aria-sort={getAriaSort('status')}>
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => toggleSort('status')}
                  >
                    <span>Status</span>
                    {renderSortIcon('status')}
                  </button>
                </th>
                <th className="align-right" aria-sort={getAriaSort('spend')}>
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => toggleSort('spend')}
                  >
                    <span>Spend</span>
                    {renderSortIcon('spend')}
                  </button>
                </th>
                <th className="align-right" aria-sort={getAriaSort('impressions')}>
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => toggleSort('impressions')}
                  >
                    <span>Impressions</span>
                    {renderSortIcon('impressions')}
                  </button>
                </th>
                <th className="align-right" aria-sort={getAriaSort('clicks')}>
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => toggleSort('clicks')}
                  >
                    <span>Clicks</span>
                    {renderSortIcon('clicks')}
                  </button>
                </th>
                <th className="align-right" aria-sort={getAriaSort('leads')}>
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => toggleSort('leads')}
                  >
                    <span>Leads</span>
                    {renderSortIcon('leads')}
                  </button>
                </th>
                <th className="align-right" aria-sort={getAriaSort('costPerLead')}>
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => toggleSort('costPerLead')}
                  >
                    <span>Cost per Lead</span>
                    {renderSortIcon('costPerLead')}
                  </button>
                </th>
                {onSelectCampaign && <th className="align-right">Details</th>}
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
                    {onSelectCampaign && (
                      <td className="align-right">
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{ height: 26, padding: '0 8px' }}
                          aria-label={`Open details for ${row.campaignName}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectCampaign(row);
                          }}
                        >
                          <span>View</span>
                          <ChevronRight size={12} aria-hidden="true" />
                        </button>
                      </td>
                    )}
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
                {onSelectCampaign && <td />}
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}
