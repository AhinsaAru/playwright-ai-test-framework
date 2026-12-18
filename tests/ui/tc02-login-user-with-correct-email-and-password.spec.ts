import { expect, test } from '@fixtures';

test('TC02 Login User with correct email and password', async ({
  page,
  testUser,
  homePage,
  loginSignupPage,
  accountStatusPage,
}) => {
  const { header } = homePage;

  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await header.goToSignupLogin();
  await expect(page).toHaveURL(/\/login$/);
  await expect(loginSignupPage.loginHeading).toBeVisible();

  await loginSignupPage.login(testUser.email, testUser.password);
  await expect(page).toHaveURL(/\/$/);
  await expect(header.loggedInAs(testUser.name)).toBeVisible();

  await header.deleteAccount();
  await expect(page).toHaveURL(/\/delete_account$/);
  await expect(accountStatusPage.accountDeletedHeading).toBeVisible();

  // Not in the official steps: finishes the flow in a known, logged-out state.
  await accountStatusPage.continue();
  await expect(page).toHaveURL(/\/$/);
  await expect(header.loggedInUser).toBeHidden();
  await expect(header.signupLoginLink).toBeVisible();
});
