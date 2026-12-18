import { expect, test } from '@fixtures';
import {
  deleteAccountThroughUi,
  expectAddressesMatch,
  registerThroughUi,
} from './helpers/checkout';

test('TC23 Verify address details in checkout page', async ({
  page,
  newUser,
  homePage,
  cartPage,
  loginSignupPage,
  signupPage,
  accountStatusPage,
  checkoutPage,
  paymentPage,
}) => {
  test.slow();
  const pages = {
    homePage,
    cartPage,
    loginSignupPage,
    signupPage,
    accountStatusPage,
    checkoutPage,
    paymentPage,
  };
  const product = 'Blue Top';

  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await homePage.header.goToSignupLogin();
  await expect(page).toHaveURL(/\/login$/);
  await registerThroughUi(pages, newUser);

  await accountStatusPage.continue();
  await expect(homePage.header.loggedInAs(newUser.name)).toBeVisible();

  await homePage.addFeatureProductToCart(product);
  await expect(homePage.cartModal.title).toBeVisible();
  await homePage.cartModal.viewCart();
  await expect(page).toHaveURL(/\/view_cart$/);
  await expect(cartPage.row(product)).toBeVisible();

  await cartPage.proceedToCheckout();
  await expect(page).toHaveURL(/\/checkout$/);
  // Both blocks, line for line and in order, against the registration data.
  await expectAddressesMatch(pages, newUser);

  await deleteAccountThroughUi(pages);
});
