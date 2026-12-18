import { expect, test } from '@fixtures';

test("TC25 Verify Scroll Up using 'Arrow' button and Scroll Down functionality", async ({
  homePage,
}) => {
  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();
  expect(await homePage.scrollY()).toBe(0);
  await expect(homePage.scrollUpArrow).toBeHidden();

  await homePage.scrollToBottom();
  await expect.poll(() => homePage.scrollY()).toBeGreaterThan(0);
  await expect(homePage.footer.subscriptionHeading).toBeInViewport();
  await expect(homePage.scrollUpArrow).toBeVisible();

  await homePage.clickScrollUpArrow();
  // Animated scroll of about 2 seconds: poll the position instead of sleeping.
  await expect.poll(() => homePage.scrollY(), { timeout: 10_000 }).toBe(0);
  await expect(homePage.activeCarouselTitle).toBeInViewport();
});
