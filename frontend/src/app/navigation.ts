import type { NavigationPageId } from '../types/marketing.ts';

export interface NavItemConfig {
  id: NavigationPageId;
  label: string;
  section: 'WORKSPACE' | 'MANAGEMENT';
  pageTitle: string;
}

export const NAVIGATION_ITEMS: readonly NavItemConfig[] = [
  {
    id: 'overview',
    label: 'Overview',
    section: 'WORKSPACE',
    pageTitle: 'Marketing Overview',
  },
  {
    id: 'campaigns',
    label: 'Campaign Analytics',
    section: 'WORKSPACE',
    pageTitle: 'Campaign Analytics',
  },
  {
    id: 'sources',
    label: 'Data Sources',
    section: 'WORKSPACE',
    pageTitle: 'Data Sources',
  },
  {
    id: 'destinations',
    label: 'Destinations',
    section: 'WORKSPACE',
    pageTitle: 'Destinations',
  },
  {
    id: 'reports',
    label: 'Reports',
    section: 'MANAGEMENT',
    pageTitle: 'Reports',
  },
  {
    id: 'settings',
    label: 'Settings',
    section: 'MANAGEMENT',
    pageTitle: 'Workspace Settings',
  },
] as const;

export interface DateRangePreset {
  id: string;
  label: string;
  dateFrom: string;
  dateTo: string;
}

export const DATE_RANGE_PRESETS: readonly DateRangePreset[] = [
  {
    id: 'nov_full',
    label: '1 Nov – 30 Nov 2026 (Full Month)',
    dateFrom: '2026-11-01',
    dateTo: '2026-11-30',
  },
  {
    id: 'nov_h1',
    label: '1 Nov – 15 Nov 2026 (First 15 Days)',
    dateFrom: '2026-11-01',
    dateTo: '2026-11-15',
  },
  {
    id: 'nov_h2',
    label: '16 Nov – 30 Nov 2026 (Last 15 Days)',
    dateFrom: '2026-11-16',
    dateTo: '2026-11-30',
  },
  {
    id: 'nov_last7',
    label: '24 Nov – 30 Nov 2026 (Last 7 Days)',
    dateFrom: '2026-11-24',
    dateTo: '2026-11-30',
  },
] as const;
