import { expect, test } from '@fixtures';
import { ApiMessage } from '@utils/api/schemas';

test('API04 PUT To All Brands List', async ({ apiClient }) => {
  const { status, body } = await apiClient.putBrandsList();

  expect(status).toBe(200);
  expect(body).toEqual({ responseCode: 405, message: ApiMessage.methodNotSupported });
});
