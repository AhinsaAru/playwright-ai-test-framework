import type { ApiClient } from '@utils/api/ApiClient';
import { buildUser } from '@utils/data/userFactory';
import type { User } from '@utils/types';
import { test as apiClientTest } from './apiClient';

interface UserFixtures {
  /**
   * A unique user created through the createAccount API before the test and deleted
   * through deleteAccount afterwards. Teardown runs whether the test passes or fails.
   */
  testUser: User;
  /**
   * Unique user data that is NOT registered yet, for tests that register through the UI.
   * Deleted through deleteAccount afterwards if the account exists, even if the test fails.
   */
  newUser: User;
}

/** Deletes the account; 404 means it is already gone (e.g. deleted through the UI). */
async function deleteIfExists(apiClient: ApiClient, user: User, fixture: string): Promise<void> {
  const deleted = await apiClient.deleteAccount(user.email, user.password);
  if (deleted.body.responseCode !== 200 && deleted.body.responseCode !== 404) {
    throw new Error(
      `${fixture} teardown: deleteAccount for ${user.email} returned ` +
        `HTTP ${deleted.status}, body ${JSON.stringify(deleted.body)}`,
    );
  }
}

export const test = apiClientTest.extend<UserFixtures>({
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
    await deleteIfExists(apiClient, user, 'testUser');
  },

  newUser: async ({ apiClient }, use) => {
    const user = buildUser();
    await use(user);
    await deleteIfExists(apiClient, user, 'newUser');
  },
});
