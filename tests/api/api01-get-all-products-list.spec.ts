import { expect, test } from '@fixtures';
import { productShape } from '@utils/api/schemas';

test.describe('API01: Get All Products List', () => {
  test('GET /api/productsList returns every product', async ({ apiClient }) => {
    const { status, body } = await apiClient.productsList();

    expect(status).toBe(200);
    expect(body.responseCode).toBe(200);
    expect(body.products).toBeDefined();
    expect(body.products?.length).toBeGreaterThan(0);
    for (const product of body.products ?? []) {
      expect(product).toMatchObject(productShape);
    }
  });

  // Required by the project instructions: prove HTTP status alone cannot be trusted,
  // because the API reports errors inside an HTTP 200 response.
  test('API errors arrive with HTTP 200, so tests must assert body.responseCode', async ({
    apiClient,
  }) => {
    const { status, body } = await apiClient.postProductsList();

    expect(status).toBe(200);
    expect(body.responseCode).toBe(405);
  });
});
