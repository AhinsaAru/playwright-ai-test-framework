import { expect, test } from '@fixtures';

test('TC08 Verify All Products and product detail page', async ({
  page,
  homePage,
  productsPage,
  productDetailPage,
}) => {
  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await homePage.header.goToProducts();
  await expect(page).toHaveURL(/\/products$/);
  await expect(page).toHaveTitle('Automation Exercise - All Products');
  await expect(productsPage.allProductsHeading).toBeVisible();

  // Every card shows a price, a name, "Add to cart" and "View Product".
  await expect(productsPage.productCards.first()).toBeVisible();
  const cardCount = await productsPage.productCards.count();
  await expect(productsPage.productPrices).toHaveText(Array<RegExp>(cardCount).fill(/^Rs\. \d+$/));
  await expect(productsPage.productNames).toHaveText(Array<RegExp>(cardCount).fill(/\S/));
  await expect(productsPage.productAddToCartButtons).toHaveCount(cardCount);
  await expect(productsPage.productViewLinks).toHaveCount(cardCount);

  const firstName = (await productsPage.productNames.first().textContent())?.trim() ?? '';

  await productsPage.viewProductByIndex(0);
  await expect(page).toHaveURL(/\/product_details\/\d+$/);
  await expect(productDetailPage.isLoaded()).toBeVisible();

  // Labels are asserted; the only value checked is the name carried over from the listing,
  // because catalogue data can change.
  await expect(productDetailPage.productName).toHaveText(firstName);
  await expect(productDetailPage.category).toBeVisible();
  await expect(productDetailPage.price).toBeVisible();
  await expect(productDetailPage.availability).toBeVisible();
  await expect(productDetailPage.condition).toBeVisible();
  await expect(productDetailPage.brand).toBeVisible();
  await expect(productDetailPage.quantityInput).toHaveValue('1');
  await expect(productDetailPage.addToCartButton).toBeVisible();
});
