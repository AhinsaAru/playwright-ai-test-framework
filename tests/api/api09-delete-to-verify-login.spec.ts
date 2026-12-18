import { expect, test } from '@fixtures';
import { ApiMessage } from '@utils/api/schemas';

test.describe('API09: DELETE To Verify Login', () => {
  test('DELETE /api/verifyLogin is rejected as an unsupported method', async ({ apiClient }) => {
    const { status, body } = await apiClient.deleteVerifyLogin();

    expect(status).toBe(200);
    expect(body).toEqual({ responseCode: 405, message: ApiMessage.methodNotSupported });
  });
});
