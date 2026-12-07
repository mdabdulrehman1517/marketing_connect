import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCount, formatInr } from '../../services/analyticsService.ts';
import type { DailyTrendPoint } from '../../types/marketing.ts';

type TrendViewMode = 'combined' | 'spend' | 'leads';

interface PerformanceTrendChartProps {
  data: DailyTrendPoint[];
  title?: string;
  subtitle?: string;
}

interface CustomTooltipPayloadItem {
  dataKey?: string;
  value?: number;
  payload?: DailyTrendPoint;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
}

function TrendTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) {
    return null;
  }
  const point = payload[0].payload;
  return (
    <div className="chart-tooltip tabular-nums">
      <div className="chart-tooltip-date">{point.label} 2026</div>
      <div className="chart-tooltip-row">
        <span style={{ color: 'var(--text-muted)' }}>Ad Spend</span>
        <strong style={{ color: 'var(--accent-primary)' }}>{formatInr(point.spend)}</strong>
      </div>
      <div className="chart-tooltip-row">
        <span style={{ color: 'var(--text-muted)' }}>Leads received</span>
        <strong style={{ color: 'var(--accent-secondary)' }}>{formatCount(point.leads)}</strong>
      </div>
      <div className="chart-tooltip-row">
        <span style={{ color: 'var(--text-muted)' }}>Clicks</span>
        <span>{formatCount(point.clicks)}</span>
      </div>
      <div className="chart-tooltip-row">
        <span style={{ color: 'var(--text-muted)' }}>Cost per lead</span>
        <span>{point.costPerLead !== null ? formatInr(point.costPerLead, true) : '—'}</span>
      </div>
    </div>
  );
}

export function PerformanceTrendChart({
  data,
  title = 'Campaign Results Over Time',
  subtitle = 'See how much you spent and how many leads came in each day',
}: PerformanceTrendChartProps) {
  const [mode, setMode] = useState<TrendViewMode>('combined');

  return (
    <section className="surface-panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">{title}</h2>
          <p className="panel-subtitle">{subtitle}</p>
        </div>

        <div className="segmented-control" role="tablist" aria-label="Choose chart view">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'combined'}
            className={`segment-btn ${mode === 'combined' ? 'active' : ''}`}
            onClick={() => setMode('combined')}
          >
            Spend &amp; Leads
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'spend'}
            className={`segment-btn ${mode === 'spend' ? 'active' : ''}`}
            onClick={() => setMode('spend')}
          >
            Ad Spend
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'leads'}
            className={`segment-btn ${mode === 'leads' ? 'active' : ''}`}
            onClick={() => setMode('leads')}
          >
            Leads
          </button>
        </div>
      </div>

      <div className="panel-body">
        {data.length === 0 ? (
          <div className="empty-state" style={{ padding: '48px 16px' }}>
            <div className="empty-state-title">No daily results for these filters</div>
            <div className="empty-state-desc">
              Connect a sample Meta Ads account or widen your date range to see daily trends.
            </div>
          </div>
        ) : (
          <>
            <div style={{ width: '100%', height: 264 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="spendAreaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="leadsAreaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d9488" stopOpacity={0.14} />
                      <stop offset="95%" stopColor="#0d9488" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceef2" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={{ stroke: '#e2e5ec' }}
                    tick={{ fill: '#6b7280', fontSize: 11.5 }}
                    minTickGap={22}
                  />
                  {(mode === 'combined' || mode === 'spend') && (
                    <YAxis
                      yAxisId="spend"
                      tickLine={false}
                      axisLine={false}
                      width={56}
                      tick={{ fill: '#6b7280', fontSize: 11.5 }}
                      tickFormatter={(val: number) => `₹${(val / 1000).toFixed(1)}k`}
                    />
                  )}
                  {(mode === 'combined' || mode === 'leads') && (
                    <YAxis
                      yAxisId="leads"
                      orientation={mode === 'combined' ? 'right' : 'left'}
                      tickLine={false}
                      axisLine={false}
                      width={40}
                      tick={{ fill: '#6b7280', fontSize: 11.5 }}
                    />
                  )}
                  <Tooltip content={<TrendTooltip />} />
                  {(mode === 'combined' || mode === 'spend') && (
                    <Area
                      yAxisId="spend"
                      type="monotone"
                      dataKey="spend"
                      name="Ad Spend"
                      stroke="#4f46e5"
                      strokeWidth={2}
                      fill="url(#spendAreaFill)"
                      isAnimationActive={false}
                      activeDot={{ r: 4, strokeWidth: 0, fill: '#4f46e5' }}
                    />
                  )}
                  {(mode === 'combined' || mode === 'leads') && (
                    <Area
                      yAxisId="leads"
                      type="monotone"
                      dataKey="leads"
                      name="Leads"
                      stroke="#0d9488"
                      strokeWidth={2}
                      fill="url(#leadsAreaFill)"
                      isAnimationActive={false}
                      activeDot={{ r: 4, strokeWidth: 0, fill: '#0d9488' }}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 20,
                marginTop: 10,
                fontSize: 12,
                color: 'var(--text-secondary)',
              }}
            >
              {(mode === 'combined' || mode === 'spend') && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 99,
                      background: 'var(--accent-primary)',
                    }}
                  />
                  Ad Spend (₹)
                </span>
              )}
              {(mode === 'combined' || mode === 'leads') && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 99,
                      background: 'var(--accent-secondary)',
                    }}
                  />
                  Leads Received
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
