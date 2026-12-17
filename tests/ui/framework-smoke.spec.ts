import { expect, test } from '@fixtures';

test.describe('Framework smoke', () => {
  test('API-created user can log in and log out through the UI', async ({
    testUser,
    homePage,
    loginSignupPage,
  }) => {
    await loginSignupPage.open();
    await expect(loginSignupPage.isLoaded()).toBeVisible();

    await loginSignupPage.login(testUser.email, testUser.password);
    await expect(homePage.header.loggedInAs(testUser.name)).toBeVisible();

    await homePage.header.logout();
    await expect(loginSignupPage.isLoaded()).toBeVisible();
    await expect(loginSignupPage.header.loggedInUser).toBeHidden();
  });
});
