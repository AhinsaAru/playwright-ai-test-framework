import { expect, test } from '@fixtures';
import { matchesSearchTerm, productShape } from '@utils/api/schemas';

for (const term of ['top', 'tshirt', 'jean']) {
  test(`API05 POST To Search Product (${term})`, async ({ apiClient }) => {
    const { status, body } = await apiClient.searchProduct(term);

    expect(status).toBe(200);
    expect(body.responseCode).toBe(200);
    expect(body.products?.length).toBeGreaterThan(0);
    for (const product of body.products ?? []) {
      expect(product).toEqual(productShape);
      expect(matchesSearchTerm(product, term), `"${product.name}" matches "${term}"`).toBe(true);
    }
  });
}
