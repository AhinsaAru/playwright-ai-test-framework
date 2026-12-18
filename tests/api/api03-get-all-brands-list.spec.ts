import { expect, test } from '@fixtures';
import { brandShape } from '@utils/api/schemas';

test('API03 Get All Brands List', async ({ apiClient }) => {
  const { status, body } = await apiClient.brandsList();

  expect(status).toBe(200);
  expect(body.responseCode).toBe(200);
  expect(body.brands?.length).toBeGreaterThan(0);
  for (const brand of body.brands ?? []) {
    expect(brand).toEqual(brandShape);
  }
});
