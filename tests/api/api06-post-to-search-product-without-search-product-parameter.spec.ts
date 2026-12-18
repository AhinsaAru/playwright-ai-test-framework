import { expect, test } from '@fixtures';
import { ApiMessage } from '@utils/api/schemas';

test('API06 POST To Search Product without search_product parameter', async ({ apiClient }) => {
  const { status, body } = await apiClient.searchProduct();

  expect(status).toBe(200);
  expect(body).toEqual({ responseCode: 400, message: ApiMessage.searchParamMissing });
});
