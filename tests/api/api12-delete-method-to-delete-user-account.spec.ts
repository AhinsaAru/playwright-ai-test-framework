import { expect, test } from '@fixtures';
import { ApiMessage } from '@utils/api/schemas';

// testUser's teardown accepts "already deleted" (404), so deleting it here is safe.
test('API12 DELETE METHOD To Delete User Account', async ({ apiClient, testUser }) => {
  const { status, body } = await apiClient.deleteAccount(testUser.email, testUser.password);

  expect(status).toBe(200);
  expect(body).toEqual({ responseCode: 200, message: ApiMessage.accountDeleted });

  const detail = await apiClient.getUserDetailByEmail(testUser.email);
  expect(detail.status).toBe(200);
  expect(detail.body).toEqual({ responseCode: 404, message: ApiMessage.emailNotFound });

  const login = await apiClient.verifyLogin({
    email: testUser.email,
    password: testUser.password,
  });
  expect(login.status).toBe(200);
  expect(login.body).toEqual({ responseCode: 404, message: ApiMessage.userNotFound });
});
