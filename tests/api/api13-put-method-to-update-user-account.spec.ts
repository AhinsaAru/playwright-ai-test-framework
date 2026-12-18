import { expect, test } from '@fixtures';
import { ApiMessage, expectedUserDetail } from '@utils/api/schemas';
import { buildUser } from '@utils/data/userFactory';

test('API13 PUT METHOD To Update User Account', async ({ apiClient, testUser }) => {
  // Same account (email + password); every other field freshly generated.
  const updated = buildUser({ email: testUser.email, password: testUser.password });

  const { status, body } = await apiClient.updateAccount(updated);
  expect(status).toBe(200);
  expect(body).toEqual({ responseCode: 200, message: ApiMessage.userUpdated });

  const detail = await apiClient.getUserDetailByEmail(testUser.email);
  expect(detail.status).toBe(200);
  expect(detail.body).toEqual({ responseCode: 200, user: expectedUserDetail(updated) });
});
