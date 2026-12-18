import { expect } from '@fixtures';
import type { PageFixtures } from '@fixtures';
import { expectedAddressLines } from '@utils/data/address';
import { buildPaymentCard } from '@utils/data/userFactory';
import type { User } from '@utils/types';

/** Shared sub-flows from specs/ui-checkout.md. Assertions live here, locators in the page objects. */

/** The two products every checkout case buys, and their order total (specs/ui-checkout.md). */
export const ORDER = {
  products: [
    { name: 'Blue Top', price: 'Rs. 500' },
    { name: 'Men Tshirt', price: 'Rs. 400' },
  ],
  total: 900,
  comment: 'Please deliver between 9am and 5pm.',
} as const;

type Pages = Pick<
  PageFixtures,
  | 'homePage'
  | 'cartPage'
  | 'loginSignupPage'
  | 'signupPage'
  | 'accountStatusPage'
  | 'checkoutPage'
  | 'paymentPage'
>;

/** Adds every ORDER product from the home page's "Features Items" ("Add to cart" → "Continue Shopping"). */
export async function addOrderProductsFromHome({
  homePage,
}: Pick<Pages, 'homePage'>): Promise<void> {
  const { cartModal } = homePage;
  for (const { name } of ORDER.products) {
    await homePage.addFeatureProductToCart(name);
    await expect(cartModal.title).toBeVisible();
    await cartModal.continueShopping();
    await expect(cartModal.root).toBeHidden();
  }
}

/** Expects the cart to hold exactly the ORDER products. */
export async function expectCartHoldsOrder({ cartPage }: Pick<Pages, 'cartPage'>): Promise<void> {
  await expect(cartPage.cartRows).toHaveCount(ORDER.products.length);
  for (const { name } of ORDER.products) {
    await expect(cartPage.row(name)).toBeVisible();
  }
}

/** "Register through the UI", starting on /login. Ends on /account_created. */
export async function registerThroughUi(
  { loginSignupPage, signupPage, accountStatusPage }: Pages,
  user: User,
): Promise<void> {
  const { page } = loginSignupPage;
  await expect(loginSignupPage.signupHeading).toBeVisible();
  await loginSignupPage.startSignup(user.name, user.email);
  await expect(signupPage.accountInformationHeading).toBeVisible();
  await signupPage.fillAccountDetails(user);
  await signupPage.createAccount();
  await expect(page).toHaveURL(/\/account_created$/);
  await expect(accountStatusPage.accountCreatedHeading).toBeVisible();
}

/** Expects both /checkout address blocks to match the user's registration details line for line. */
export async function expectAddressesMatch(
  { checkoutPage }: Pick<Pages, 'checkoutPage'>,
  user: User,
): Promise<void> {
  await expect(checkoutPage.deliveryAddressLines).toHaveText(
    expectedAddressLines(user, 'delivery'),
  );
  await expect(checkoutPage.billingAddressLines).toHaveText(expectedAddressLines(user, 'billing'));
}

/** Expects /checkout to list the ORDER products, one each, and the order total. */
export async function expectOrderReview({
  checkoutPage,
}: Pick<Pages, 'checkoutPage'>): Promise<void> {
  await expect(checkoutPage.orderRows).toHaveCount(ORDER.products.length);
  for (const { name, price } of ORDER.products) {
    await expect(checkoutPage.orderRowPrice(name)).toHaveText(price);
    await expect(checkoutPage.orderRowQuantity(name)).toHaveText('1');
  }
  await expect(checkoutPage.totalAmount).toHaveText(`Rs. ${ORDER.total}`);
}

/** From /checkout: comment, "Place Order", pay. Ends on /payment_done/<total> with "Order Placed!". */
export async function placeOrderAndPay(
  { checkoutPage, paymentPage }: Pick<Pages, 'checkoutPage' | 'paymentPage'>,
  user: User,
): Promise<void> {
  const { page } = checkoutPage;
  await checkoutPage.addComment(ORDER.comment);
  await expect(checkoutPage.commentInput).toHaveValue(ORDER.comment);
  await checkoutPage.placeOrder();
  await expect(page).toHaveURL(/\/payment$/);
  await expect(paymentPage.paymentHeading).toBeVisible();

  // "Your order has been placed successfully!" is only on screen for milliseconds while the form
  // submits, which cannot be asserted reliably (see AI-NOTES.md, TC14). Its presence in the form is
  // checked instead; "Order Placed!" below is the lasting confirmation the plan relies on.
  await expect(paymentPage.orderSuccessMessage).toBeAttached();
  await expect(paymentPage.orderSuccessMessage).toBeHidden();
  await paymentPage.payAndConfirm(buildPaymentCard(`${user.firstName} ${user.lastName}`));

  await expect(page).toHaveURL(`/payment_done/${ORDER.total}`);
  await expect(paymentPage.orderPlacedHeading).toBeVisible();
  await expect(paymentPage.orderConfirmedMessage).toBeVisible();
}

/** "Delete Account" → "Account Deleted!" → "Continue" → logged out on /. */
export async function deleteAccountThroughUi({
  homePage,
  accountStatusPage,
}: Pick<Pages, 'homePage' | 'accountStatusPage'>): Promise<void> {
  const { page, header } = homePage;
  await header.deleteAccount();
  await expect(page).toHaveURL(/\/delete_account$/);
  await expect(accountStatusPage.accountDeletedHeading).toBeVisible();
  await accountStatusPage.continue();
  await expect(page).toHaveURL(/\/$/);
  await expect(header.loggedInUser).toBeHidden();
}
