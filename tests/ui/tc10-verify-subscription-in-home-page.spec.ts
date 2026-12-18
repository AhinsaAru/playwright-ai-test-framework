import { expect, test } from '@fixtures';
import { uniqueEmail } from '@utils/data/userFactory';

test('TC10 Verify Subscription in home page', async ({ page, homePage }) => {
  const { footer } = homePage;

  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await homePage.scrollToBottom();
  await expect(footer.root).toBeInViewport();
  await expect(footer.subscriptionHeading).toBeVisible();
  await expect(footer.subscriptionEmailInput).toBeVisible();
  await expect(footer.subscribeButton).toBeVisible();

  const homeUrl = page.url();
  await footer.subscribe(uniqueEmail('sub'));
  // The message hides again after about 1.5 seconds, so assert straight away with no fixed wait.
  await expect(footer.subscriptionSuccessMessage).toBeVisible();
  await expect(page).toHaveURL(homeUrl);
});
