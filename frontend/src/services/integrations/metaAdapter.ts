import { DEMO_META_AD_ACCOUNTS } from '../../data/demoData.ts';
import type { DemoAdAccount } from '../../types/marketing.ts';

export interface MetaIntegrationAdapter {
  readonly mode: 'demo' | 'oauth_live';
  discoverAccessibleAccounts(): Promise<readonly DemoAdAccount[]>;
}

/**
 * Demo adapter used while live Meta OAuth is not yet wired to the backend.
 * Keeps UI components decoupled from whether accounts come from sample memory
 * or `/api/v1/sources/meta_ads/accounts/discover`.
 */
export const demoMetaIntegrationAdapter: MetaIntegrationAdapter = {
  mode: 'demo',
  async discoverAccessibleAccounts(): Promise<readonly DemoAdAccount[]> {
    return DEMO_META_AD_ACCOUNTS;
  },
};
