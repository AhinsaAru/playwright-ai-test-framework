import { expect, test } from '@fixtures';

test('TC20 Search Products and Verify Cart After Login', async ({
  page,
  testUser,
  homePage,
  productsPage,
  cartPage,
  loginSignupPage,
}) => {
  // About 9 page loads and 3 add-to-cart calls on the live site; under load passing runs took
  // 59-68s in the Phase 7 runs, right at the default 60s limit (see AI-NOTES.md).
  test.slow();
  const term = 'jeans';
  const { cartModal } = productsPage;

  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await homePage.header.goToProducts();
  await expect(page).toHaveURL(/\/products$/);
  await expect(productsPage.allProductsHeading).toBeVisible();

  await productsPage.search(term);
  // Wait for the results page before counting, or the count comes from the previous listing.
  await expect(page).toHaveURL(`/products?search=${term}`);
  await expect(productsPage.searchedProductsHeading).toBeVisible();
  await expect(productsPage.productNames.first()).toBeVisible();
  const names = (await productsPage.productNames.allTextContents()).map((name) => name.trim());
  const prices = (await productsPage.productPrices.allTextContents()).map((price) => price.trim());
  expect(names).toHaveLength(3);
  for (const name of names) {
    expect(name).toMatch(/jeans/i);
  }

  for (let index = 0; index < names.length; index++) {
    await productsPage.addProductToCartByIndex(index);
    await expect(cartModal.title).toBeVisible();
    await cartModal.continueShopping();
    await expect(cartModal.root).toBeHidden();
    await expect(page).toHaveURL(`/products?search=${term}`);
  }

  const expectCartToHoldResults = async (): Promise<void> => {
    await expect(cartPage.cartRows).toHaveCount(names.length);
    for (const [index, name] of names.entries()) {
      await expect(cartPage.rowPrice(name)).toHaveText(prices[index]);
      await expect(cartPage.rowQuantity(name)).toHaveText('1');
    }
  };

  await productsPage.header.goToCart();
  await expect(page).toHaveURL(/\/view_cart$/);
  await expectCartToHoldResults();

  await cartPage.header.goToSignupLogin();
  await loginSignupPage.login(testUser.email, testUser.password);
  await expect(page).toHaveURL(/\/$/);
  await expect(homePage.header.loggedInAs(testUser.name)).toBeVisible();

  await homePage.header.goToCart();
  await expect(page).toHaveURL(/\/view_cart$/);
  await expectCartToHoldResults();
});
