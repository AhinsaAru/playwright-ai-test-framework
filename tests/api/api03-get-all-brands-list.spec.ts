import { expect, test } from '@fixtures';
import { brandShape } from '@utils/api/schemas';

test.describe('API03: Get All Brands List', () => {
  test('GET /api/brandsList returns every brand', async ({ apiClient }) => {
    const { status, body } = await apiClient.brandsList();

    expect(status).toBe(200);
    expect(body.responseCode).toBe(200);
    expect(body.brands).toBeDefined();
    expect(body.brands?.length).toBeGreaterThan(0);
    for (const brand of body.brands ?? []) {
      expect(brand).toMatchObject(brandShape);
    }
  });
});
