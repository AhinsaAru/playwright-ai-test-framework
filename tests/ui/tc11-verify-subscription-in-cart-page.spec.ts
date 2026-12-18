import { expect, test } from '@fixtures';
import { uniqueEmail } from '@utils/data/userFactory';

test('TC11 Verify Subscription in Cart page', async ({ page, homePage, cartPage }) => {
  const { footer } = cartPage;

  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await homePage.header.goToCart();
  await expect(page).toHaveURL(/\/view_cart$/);
  await expect(cartPage.breadcrumb).toContainText('Home');
  await expect(cartPage.breadcrumb).toContainText('Shopping Cart');
  await expect(cartPage.emptyCartMessage).toBeVisible();

  await cartPage.scrollToBottom();
  await expect(footer.root).toBeInViewport();
  await expect(footer.subscriptionHeading).toBeVisible();
  await expect(footer.subscriptionEmailInput).toBeVisible();
  await expect(footer.subscribeButton).toBeVisible();

  const cartUrl = page.url();
  await footer.subscribe(uniqueEmail('sub'));
  // The message hides again after about 1.5 seconds, so assert straight away with no fixed wait.
  await expect(footer.subscriptionSuccessMessage).toBeVisible();
  await expect(page).toHaveURL(cartUrl);
});
