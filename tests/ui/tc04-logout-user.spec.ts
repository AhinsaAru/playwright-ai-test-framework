import { expect, test } from '@fixtures';

test.describe('TC04: Logout User', () => {
  test('logs out and returns to the login page', async ({
    testUser,
    homePage,
    loginSignupPage,
  }) => {
    await homePage.open();
    await expect(homePage.isLoaded()).toBeVisible();

    await homePage.header.goToSignupLogin();
    await expect(loginSignupPage.loginHeading).toBeVisible();

    await loginSignupPage.login(testUser.email, testUser.password);
    await expect(homePage.header.loggedInAs(testUser.name)).toBeVisible();

    await homePage.header.logout();
    await expect(loginSignupPage.page).toHaveURL(/\/login$/);
    await expect(loginSignupPage.loginHeading).toBeVisible();
    await expect(homePage.header.loggedInUser).toBeHidden();
  });
});
