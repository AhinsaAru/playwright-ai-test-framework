import { expect, test } from '@fixtures';

test.describe('TC01: Register User', () => {
  test('registers a new user through the UI and deletes the account', async ({
    newUser,
    homePage,
    loginSignupPage,
    signupPage,
    accountStatusPage,
  }) => {
    // Longest flow (5 page loads); took ~60s on WebKit against the live site, the default limit.
    test.slow();

    await homePage.open();
    await expect(homePage.isLoaded()).toBeVisible();

    await homePage.header.goToSignupLogin();
    await expect(loginSignupPage.signupHeading).toBeVisible();

    await loginSignupPage.startSignup(newUser.name, newUser.email);
    await expect(signupPage.accountInformationHeading).toBeVisible();

    await signupPage.fillAccountDetails(newUser, { newsletter: true, specialOffers: true });
    await signupPage.createAccount();
    await expect(accountStatusPage.accountCreatedHeading).toBeVisible();

    await accountStatusPage.continue();
    await expect(homePage.header.loggedInAs(newUser.name)).toBeVisible();

    await homePage.header.deleteAccount();
    await expect(accountStatusPage.accountDeletedHeading).toBeVisible();
    await accountStatusPage.continue();
    await expect(homePage.header.loggedInUser).toBeHidden();
  });
});
