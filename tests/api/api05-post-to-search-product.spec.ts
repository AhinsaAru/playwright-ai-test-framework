import { expect, test } from '@fixtures';
import { productShape } from '@utils/api/schemas';

test.describe('API05: POST To Search Product', () => {
  for (const term of ['top', 'tshirt', 'jean']) {
    test(`POST /api/searchProduct finds products for "${term}"`, async ({ apiClient }) => {
      const { status, body } = await apiClient.searchProduct(term);

      expect(status).toBe(200);
      expect(body.responseCode).toBe(200);
      expect(body.products?.length).toBeGreaterThan(0);
      for (const product of body.products ?? []) {
        expect(product).toMatchObject(productShape);
      }
    });
  }
});
