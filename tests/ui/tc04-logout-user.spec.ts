import { expect, test } from '@fixtures';

test('TC04 Logout User', async ({ page, testUser, homePage, loginSignupPage }) => {
  const { header } = homePage;

  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await header.goToSignupLogin();
  await expect(page).toHaveURL(/\/login$/);
  await expect(loginSignupPage.loginHeading).toBeVisible();

  await loginSignupPage.login(testUser.email, testUser.password);
  await expect(page).toHaveURL(/\/$/);
  await expect(header.loggedInAs(testUser.name)).toBeVisible();

  await header.logout();
  await expect(page).toHaveURL(/\/login$/);
  await expect(loginSignupPage.loginHeading).toBeVisible();
  await expect(header.signupLoginLink).toBeVisible();
  await expect(header.loggedInUser).toBeHidden();
  await expect(header.logoutLink).toBeHidden();
  await expect(header.deleteAccountLink).toBeHidden();
});
