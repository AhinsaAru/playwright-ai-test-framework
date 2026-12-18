import { expect, test } from '@fixtures';
import { ApiMessage } from '@utils/api/schemas';

test.describe('API06: POST To Search Product without search_product parameter', () => {
  test('POST /api/searchProduct without search_product is a bad request', async ({
    apiClient,
  }) => {
    const { status, body } = await apiClient.searchProduct();

    expect(status).toBe(200);
    expect(body).toEqual({ responseCode: 400, message: ApiMessage.searchParamMissing });
  });
});
