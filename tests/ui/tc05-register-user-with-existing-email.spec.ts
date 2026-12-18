import { expect, test } from '@fixtures';

test.describe('TC05: Register User with existing email', () => {
  test('rejects signup with an already registered email', async ({
    testUser,
    homePage,
    loginSignupPage,
  }) => {
    await homePage.open();
    await expect(homePage.isLoaded()).toBeVisible();

    await homePage.header.goToSignupLogin();
    await expect(loginSignupPage.signupHeading).toBeVisible();

    await loginSignupPage.startSignup(testUser.name, testUser.email);
    await expect(loginSignupPage.signupError).toBeVisible();
    await expect(loginSignupPage.page).toHaveURL(/\/signup$/);
  });
});
