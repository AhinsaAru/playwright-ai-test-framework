import { expect, test } from '@fixtures';
import { ApiMessage } from '@utils/api/schemas';
import { uniqueEmail } from '@utils/data/userFactory';

test('API10 POST To Verify Login with invalid details: unknown email', async ({ apiClient }) => {
  const { status, body } = await apiClient.verifyLogin({
    email: uniqueEmail('no-such-user'),
    password: 'not-a-real-password',
  });

  expect(status).toBe(200);
  expect(body).toEqual({ responseCode: 404, message: ApiMessage.userNotFound });
});

test('API10 POST To Verify Login with invalid details: wrong password', async ({
  apiClient,
  testUser,
}) => {
  const { status, body } = await apiClient.verifyLogin({
    email: testUser.email,
    password: `${testUser.password}-wrong`,
  });

  expect(status).toBe(200);
  expect(body).toEqual({ responseCode: 404, message: ApiMessage.userNotFound });
});
