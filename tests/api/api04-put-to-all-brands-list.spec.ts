import { expect, test } from '@fixtures';
import { ApiMessage } from '@utils/api/schemas';

test.describe('API04: PUT To All Brands List', () => {
  test('PUT /api/brandsList is rejected as an unsupported method', async ({ apiClient }) => {
    const { status, body } = await apiClient.putBrandsList();

    expect(status).toBe(200);
    expect(body).toEqual({ responseCode: 405, message: ApiMessage.methodNotSupported });
  });
});
