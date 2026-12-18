import { expect, test } from '@fixtures';
import {
  addOrderProductsFromHome,
  deleteAccountThroughUi,
  expectAddressesMatch,
  expectCartHoldsOrder,
  expectOrderReview,
  placeOrderAndPay,
  registerThroughUi,
} from './helpers/checkout';

test('TC15 Place Order: Register before Checkout', async ({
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

  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await homePage.header.goToSignupLogin();
  await expect(page).toHaveURL(/\/login$/);
  await registerThroughUi(pages, newUser);

  await accountStatusPage.continue();
  await expect(page).toHaveURL(/\/$/);
  await expect(homePage.header.loggedInAs(newUser.name)).toBeVisible();

  await addOrderProductsFromHome(pages);
  await homePage.header.goToCart();
  await expect(page).toHaveURL(/\/view_cart$/);
  await expectCartHoldsOrder(pages);

  // Logged in, so checkout opens directly with no modal.
  await cartPage.proceedToCheckout();
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(checkoutPage.addressDetailsHeading).toBeVisible();
  await expect(checkoutPage.reviewOrderHeading).toBeVisible();
  await expectAddressesMatch(pages, newUser);
  await expectOrderReview(pages);

  await placeOrderAndPay(pages, newUser);
  await deleteAccountThroughUi(pages);
});
