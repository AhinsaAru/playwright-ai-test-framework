import { expect, test } from '@fixtures';
import { ApiMessage, expectedUserDetail } from '@utils/api/schemas';

// newUser is unregistered data; its fixture deletes the account afterwards, even on failure.
test('API11 POST To Create/Register User Account', async ({ apiClient, newUser }) => {
  const { status, body } = await apiClient.createAccount(newUser);

  expect(status).toBe(200);
  expect(body).toEqual({ responseCode: 201, message: ApiMessage.userCreated });

  const detail = await apiClient.getUserDetailByEmail(newUser.email);
  expect(detail.status).toBe(200);
  expect(detail.body).toEqual({ responseCode: 200, user: expectedUserDetail(newUser) });
});
