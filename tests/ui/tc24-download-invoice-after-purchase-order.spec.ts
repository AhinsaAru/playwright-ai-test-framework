import { readFile } from 'node:fs/promises';
import { expect, test } from '@fixtures';
import {
  ORDER,
  addOrderProductsFromHome,
  deleteAccountThroughUi,
  expectAddressesMatch,
  expectCartHoldsOrder,
  expectOrderReview,
  placeOrderAndPay,
  registerThroughUi,
} from './helpers/checkout';

test('TC24 Download Invoice after purchase order', async ({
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

  // Steps 1–12 as TC14: guest cart, register from the checkout modal, check out and pay.
  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();
  await addOrderProductsFromHome(pages);
  await homePage.header.goToCart();
  await expectCartHoldsOrder(pages);
  await cartPage.proceedToCheckout();
  await expect(cartPage.checkoutModal).toBeVisible();
  await cartPage.goToRegisterLoginFromCheckoutModal();
  await expect(page).toHaveURL(/\/login$/);
  await registerThroughUi(pages, newUser);
  await accountStatusPage.continue();
  await expect(homePage.header.loggedInAs(newUser.name)).toBeVisible();
  await homePage.header.goToCart();
  await expectCartHoldsOrder(pages);
  await cartPage.proceedToCheckout();
  await expect(page).toHaveURL(/\/checkout$/);
  await expectAddressesMatch(pages, newUser);
  await expectOrderReview(pages);
  await placeOrderAndPay(pages, newUser);

  const download = await paymentPage.downloadInvoice();
  expect(download.suggestedFilename()).toBe('invoice.txt');
  await expect(page).toHaveURL(`/payment_done/${ORDER.total}`);
  // The invoice greets the buyer by first and last name; the amount has no "Rs." prefix.
  const invoice = await readFile(await download.path(), 'utf8');
  expect(invoice).toBe(
    `Hi ${newUser.firstName} ${newUser.lastName}, Your total purchase amount is ${ORDER.total}. Thank you`,
  );

  await paymentPage.continue();
  await expect(page).toHaveURL(/\/$/);
  await expect(homePage.header.loggedInAs(newUser.name)).toBeVisible();
  // A completed order empties the cart.
  await homePage.header.goToCart();
  await expect(cartPage.emptyCartMessage).toBeVisible();

  await deleteAccountThroughUi(pages);
});
