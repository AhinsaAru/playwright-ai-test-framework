import { expect, test } from '@fixtures';

test('TC19 View & Cart Brand Products', async ({ page, homePage, productsPage }) => {
  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await homePage.header.goToProducts();
  await expect(page).toHaveURL(/\/products$/);
  await expect(productsPage.allProductsHeading).toBeVisible();

  // 8 brands at the time of planning (specs/ui-products.md); each link starts with its count, e.g. "(6)".
  await expect(productsPage.brandsHeading).toBeVisible();
  await expect(productsPage.brandLinks).toHaveText(Array<RegExp>(8).fill(/^\s*\(\d+\)\s*\S/));

  for (const brand of ['Polo', 'Madame']) {
    const expectedCount = await productsPage.brandProductCount(brand);
    expect(expectedCount).toBeGreaterThan(0);

    await productsPage.openBrand(brand);
    await expect(page).toHaveURL(`/brand_products/${brand}`);
    await expect(productsPage.listingTitle).toHaveText(`Brand - ${brand} Products`);
    await expect(productsPage.productCards).toHaveCount(expectedCount);
  }
});
