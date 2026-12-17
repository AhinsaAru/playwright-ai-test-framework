import { test as base } from '@playwright/test';
import { ApiClient } from '@utils/api/ApiClient';

/** ApiClient built on Playwright's `request` fixture (uses `baseURL` from the config). */
export const test = base.extend<{ apiClient: ApiClient }>({
  apiClient: async ({ request }, use) => {
    await use(new ApiClient(request));
  },
});
