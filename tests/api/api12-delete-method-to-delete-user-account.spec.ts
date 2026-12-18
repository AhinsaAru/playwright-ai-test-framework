import { expect, test } from '@fixtures';
import { ApiMessage } from '@utils/api/schemas';

test.describe('API12: DELETE METHOD To Delete User Account', () => {
  test('DELETE /api/deleteAccount removes the user', async ({ apiClient, testUser }) => {
    const { status, body } = await apiClient.deleteAccount(testUser.email, testUser.password);

    expect(status).toBe(200);
    expect(body).toEqual({ responseCode: 200, message: ApiMessage.accountDeleted });

    const login = await apiClient.verifyLogin({
      email: testUser.email,
      password: testUser.password,
    });
    expect(login.body).toEqual({ responseCode: 404, message: ApiMessage.userNotFound });
  });
});
