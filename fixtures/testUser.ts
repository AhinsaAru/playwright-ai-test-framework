import { buildUser } from '@utils/data/userFactory';
import type { User } from '@utils/types';
import { test as apiClientTest } from './apiClient';

/**
 * A unique user created through the createAccount API before the test and deleted through
 * deleteAccount afterwards. Teardown runs whether the test passes or fails.
 */
export const test = apiClientTest.extend<{ testUser: User }>({
  testUser: async ({ apiClient }, use) => {
    const user = buildUser();

    const created = await apiClient.createAccount(user);
    if (created.body.responseCode !== 201) {
      throw new Error(
        `testUser setup: createAccount for ${user.email} returned ` +
          `HTTP ${created.status}, body ${JSON.stringify(created.body)}`,
      );
    }

    await use(user);

    const deleted = await apiClient.deleteAccount(user.email, user.password);
    // 404 means the test already deleted the account itself (e.g. through "Delete Account").
    if (deleted.body.responseCode !== 200 && deleted.body.responseCode !== 404) {
      throw new Error(
        `testUser teardown: deleteAccount for ${user.email} returned ` +
          `HTTP ${deleted.status}, body ${JSON.stringify(deleted.body)}`,
      );
    }
  },
});
