import { expect, test } from '@fixtures';
import { ApiMessage } from '@utils/api/schemas';

test('API07 POST To Verify Login with valid details', async ({ apiClient, testUser }) => {
  const { status, body } = await apiClient.verifyLogin({
    email: testUser.email,
    password: testUser.password,
  });

  expect(status).toBe(200);
  expect(body).toEqual({ responseCode: 200, message: ApiMessage.userExists });
});
