import { expect, test } from '@fixtures';

test('TC22 Add to cart from Recommended items', async ({ page, homePage, cartPage }) => {
  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await homePage.scrollToBottom();
  // DOM text is "recommended items"; the role name match is case-insensitive.
  await expect(homePage.recommendedItemsHeading).toBeVisible();
  await expect(homePage.activeRecommendedItems.first()).toBeVisible();

  // The carousel rotates, so the product is read when it is added, not from a fixed list.
  const name = await homePage.addFirstActiveRecommendedProductToCart();
  expect(name).not.toBe('');
  await expect(homePage.cartModal.title).toBeVisible();

  await homePage.cartModal.viewCart();
  await expect(page).toHaveURL(/\/view_cart$/);
  await expect(cartPage.cartRows).toHaveCount(1);
  await expect(cartPage.row(name)).toBeVisible();
  await expect(cartPage.rowQuantity(name)).toHaveText('1');
});
