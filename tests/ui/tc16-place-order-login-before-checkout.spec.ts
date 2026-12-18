import { expect, test } from '@fixtures';
import {
  addOrderProductsFromHome,
  deleteAccountThroughUi,
  expectAddressesMatch,
  expectCartHoldsOrder,
  expectOrderReview,
  placeOrderAndPay,
} from './helpers/checkout';

test('TC16 Place Order: Login before Checkout', async ({
  page,
  testUser,
  homePage,
  cartPage,
  loginSignupPage,
  accountStatusPage,
  checkoutPage,
  paymentPage,
}) => {
  test.slow();
  const pages = { homePage, cartPage, accountStatusPage, checkoutPage, paymentPage };

  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await homePage.header.goToSignupLogin();
  await expect(page).toHaveURL(/\/login$/);
  await expect(loginSignupPage.loginHeading).toBeVisible();
  await loginSignupPage.login(testUser.email, testUser.password);
  await expect(page).toHaveURL(/\/$/);
  await expect(homePage.header.loggedInAs(testUser.name)).toBeVisible();

  await addOrderProductsFromHome(pages);
  await homePage.header.goToCart();
  await expect(page).toHaveURL(/\/view_cart$/);
  await expectCartHoldsOrder(pages);

  await cartPage.proceedToCheckout();
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(checkoutPage.addressDetailsHeading).toBeVisible();
  await expect(checkoutPage.reviewOrderHeading).toBeVisible();
  // The API-registered account shows its address in the same format as a UI-registered one.
  await expectAddressesMatch(pages, testUser);
  await expectOrderReview(pages);

  await placeOrderAndPay(pages, testUser);
  await deleteAccountThroughUi(pages);
});
