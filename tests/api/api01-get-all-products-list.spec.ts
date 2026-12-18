import { expect, test } from '@fixtures';
import { ApiMessage, productShape } from '@utils/api/schemas';

test('API01 Get All Products List', async ({ apiClient }) => {
  const { status, body } = await apiClient.productsList();

  expect(status).toBe(200);
  expect(body.responseCode).toBe(200);
  expect(body.products?.length).toBeGreaterThan(0);
  for (const product of body.products ?? []) {
    expect(product).toEqual(productShape);
  }
});

// Required by the project instructions: prove in the first API test that HTTP status alone
// cannot be trusted. Every endpoint answers HTTP 200; the real result is body.responseCode.
test('API01 Get All Products List: errors arrive as HTTP 200 with the code in the body', async ({
  apiClient,
}) => {
  const { status, body } = await apiClient.postProductsList();

  expect(status).toBe(200);
  expect(body).toEqual({ responseCode: 405, message: ApiMessage.methodNotSupported });
});
