import { expect, test } from '@fixtures';

test("TC26 Verify Scroll Up without 'Arrow' button and Scroll Down functionality", async ({
  homePage,
}) => {
  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();
  expect(await homePage.scrollY()).toBe(0);

  await homePage.scrollToBottom();
  await expect(homePage.footer.subscriptionHeading).toBeInViewport();

  await homePage.scrollToTop();
  await expect.poll(() => homePage.scrollY(), { timeout: 10_000 }).toBe(0);
  await expect(homePage.activeCarouselTitle).toBeInViewport();
  await expect(homePage.scrollUpArrow).toBeHidden();
});
