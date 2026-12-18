import { expect, test } from '@fixtures';
import { ApiMessage } from '@utils/api/schemas';
import { buildUser } from '@utils/data/userFactory';

test.describe('API11: POST To Create/Register User Account', () => {
  test('POST /api/createAccount registers a new user', async ({ apiClient }) => {
    const user = buildUser();

    try {
      const { status, body } = await apiClient.createAccount(user);
      expect(status).toBe(200);
      expect(body).toEqual({ responseCode: 201, message: ApiMessage.userCreated });

      const detail = await apiClient.getUserDetailByEmail(user.email);
      expect(detail.body.responseCode).toBe(200);
      expect(detail.body.user).toMatchObject({ name: user.name, email: user.email });
    } finally {
      await apiClient.deleteAccount(user.email, user.password);
    }
  });
});
