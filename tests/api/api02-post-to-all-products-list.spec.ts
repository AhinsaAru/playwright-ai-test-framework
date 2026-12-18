import { expect, test } from '@fixtures';
import { ApiMessage } from '@utils/api/schemas';

test.describe('API02: POST To All Products List', () => {
  test('POST /api/productsList is rejected as an unsupported method', async ({ apiClient }) => {
    const { status, body } = await apiClient.postProductsList();

    expect(status).toBe(200);
    expect(body).toEqual({ responseCode: 405, message: ApiMessage.methodNotSupported });
  });
});
