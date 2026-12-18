import { expect, test } from '@fixtures';

test.describe('TC02: Login User with correct email and password', () => {
  test('logs in with valid credentials and deletes the account', async ({
    testUser,
    homePage,
    loginSignupPage,
    accountStatusPage,
  }) => {
    await homePage.open();
    await expect(homePage.isLoaded()).toBeVisible();

    await homePage.header.goToSignupLogin();
    await expect(loginSignupPage.loginHeading).toBeVisible();

    await loginSignupPage.login(testUser.email, testUser.password);
    await expect(homePage.header.loggedInAs(testUser.name)).toBeVisible();

    await homePage.header.deleteAccount();
    await expect(accountStatusPage.accountDeletedHeading).toBeVisible();
  });
});
