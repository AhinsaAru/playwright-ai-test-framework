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

test('TC14 Place Order: Register while Checkout', async ({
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
  await addOrderProductsFromHome(pages);

  await homePage.header.goToCart();
  await expect(page).toHaveURL(/\/view_cart$/);
  await expect(cartPage.isLoaded()).toBeVisible();
  await expectCartHoldsOrder(pages);

  // A guest gets a modal instead of the checkout page.
  await cartPage.proceedToCheckout();
  await expect(cartPage.checkoutModal).toBeVisible();
  await expect(cartPage.checkoutModalMessage).toBeVisible();
  await expect(cartPage.checkoutModalRegisterLoginLink).toBeVisible();
  await expect(cartPage.checkoutModalContinueButton).toBeVisible();
  await expect(page).toHaveURL(/\/view_cart$/);

  await cartPage.goToRegisterLoginFromCheckoutModal();
  await expect(page).toHaveURL(/\/login$/);
  await registerThroughUi(pages, newUser);

  await accountStatusPage.continue();
  await expect(page).toHaveURL(/\/$/);
  await expect(homePage.header.loggedInAs(newUser.name)).toBeVisible();

  // The guest cart survives registration.
  await homePage.header.goToCart();
  await expectCartHoldsOrder(pages);

  await cartPage.proceedToCheckout();
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(cartPage.checkoutModal).toBeHidden();
  await expect(checkoutPage.addressDetailsHeading).toBeVisible();
  await expect(checkoutPage.reviewOrderHeading).toBeVisible();
  await expectAddressesMatch(pages, newUser);
  await expectOrderReview(pages);

  await placeOrderAndPay(pages, newUser);
  await deleteAccountThroughUi(pages);
});
