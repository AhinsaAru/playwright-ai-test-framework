import { expect, test } from '@fixtures';

test('TC05 Register User with existing email', async ({
  page,
  testUser,
  homePage,
  loginSignupPage,
  signupPage,
}) => {
  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await homePage.header.goToSignupLogin();
  await expect(page).toHaveURL(/\/login$/);
  await expect(loginSignupPage.signupHeading).toBeVisible();

  await loginSignupPage.startSignup(testUser.name, testUser.email);
  // The site moves to /signup but keeps showing the login and signup forms with the error.
  await expect(page).toHaveURL(/\/signup$/);
  // The site's own wording: "already exist!", not "exists".
  await expect(loginSignupPage.signupError).toHaveText('Email Address already exist!');
  await expect(loginSignupPage.signupHeading).toBeVisible();
  await expect(loginSignupPage.loginHeading).toBeVisible();
  await expect(signupPage.accountInformationHeading).toBeHidden();
});
