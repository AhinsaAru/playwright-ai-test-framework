import { expect, test } from '@fixtures';

test('TC09 Search Product', async ({ page, apiClient, homePage, productsPage }) => {
  const term = 'jeans';

  // The search API is the source of truth for "exactly the matching products".
  const apiSearch = await apiClient.searchProduct(term);
  expect(apiSearch.body.responseCode).toBe(200);
  const expectedNames = (apiSearch.body.products ?? []).map((product) => product.name);
  expect(expectedNames.length).toBeGreaterThan(0);

  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await homePage.header.goToProducts();
  await expect(page).toHaveURL(/\/products$/);
  await expect(productsPage.allProductsHeading).toBeVisible();

  await productsPage.search(term);
  await expect(page).toHaveURL(`/products?search=${term}`);
  await expect(productsPage.searchedProductsHeading).toBeVisible();
  await expect(productsPage.allProductsHeading).toBeHidden();

  await expect(productsPage.productNames).toHaveText(expectedNames);
  // A name check is safe for "jeans"; broader terms also match by category (see the plan).
  await expect(productsPage.productNames).toHaveText(
    Array<RegExp>(expectedNames.length).fill(new RegExp(term, 'i')),
  );
});
