import { expect, test } from '@fixtures';
import { expectedUserDetail } from '@utils/api/schemas';

test('API14 GET user account detail by email', async ({ apiClient, testUser }) => {
  const { status, body } = await apiClient.getUserDetailByEmail(testUser.email);

  expect(status).toBe(200);
  expect(body).toEqual({ responseCode: 200, user: expectedUserDetail(testUser) });
});
