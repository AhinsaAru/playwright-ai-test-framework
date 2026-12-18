import { expect, test } from '@fixtures';
import { ApiMessage } from '@utils/api/schemas';

test.describe('API08: POST To Verify Login without email parameter', () => {
  test('POST /api/verifyLogin with only a password is a bad request', async ({
    apiClient,
    testUser,
  }) => {
    const { status, body } = await apiClient.verifyLogin({ password: testUser.password });

    expect(status).toBe(200);
    expect(body).toEqual({ responseCode: 400, message: ApiMessage.loginParamMissing });
  });
});
