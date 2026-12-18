import { expect, test } from '@fixtures';

test('TC17 Remove Products From Cart', async ({ page, homePage, cartPage }) => {
  const { cartModal } = homePage;
  const products = ['Blue Top', 'Men Tshirt'];

  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  for (const name of products) {
    await homePage.addFeatureProductToCart(name);
    await expect(cartModal.title).toBeVisible();
    await cartModal.continueShopping();
    await expect(cartModal.root).toBeHidden();
  }

  await homePage.header.goToCart();
  await expect(page).toHaveURL(/\/view_cart$/);
  await expect(cartPage.cartRows).toHaveCount(2);
  for (const name of products) {
    await expect(cartPage.row(name)).toBeVisible();
  }

  // The row is removed in place: no page reload, the URL stays /view_cart.
  await cartPage.removeProduct('Blue Top');
  await expect(cartPage.row('Blue Top')).toHaveCount(0);
  await expect(cartPage.row('Men Tshirt')).toBeVisible();
  await expect(cartPage.cartRows).toHaveCount(1);
  await expect(page).toHaveURL(/\/view_cart$/);

  // Optional extension in the plan: removing the last row shows the empty-cart message.
  await cartPage.removeProduct('Men Tshirt');
  await expect(cartPage.cartRows).toHaveCount(0);
  await expect(cartPage.emptyCartMessage).toBeVisible();
});
