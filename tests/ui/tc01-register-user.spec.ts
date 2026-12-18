import { expect, test } from '@fixtures';

test('TC01 Register User', async ({
  page,
  newUser,
  homePage,
  loginSignupPage,
  signupPage,
  accountStatusPage,
}) => {
  // Longest flow (5 page loads); took ~60s on WebKit against the live site, the default limit.
  test.slow();
  const { header } = homePage;

  await homePage.open();
  await expect(header.logo).toBeVisible();
  await expect(homePage.isLoaded()).toBeVisible();
  // The current page's nav link is highlighted with an inline orange colour.
  await expect(header.homeLink).toHaveCSS('color', 'rgb(255, 165, 0)');

  await header.goToSignupLogin();
  await expect(page).toHaveURL(/\/login$/);
  await expect(loginSignupPage.signupHeading).toBeVisible();

  await loginSignupPage.startSignup(newUser.name, newUser.email);
  await expect(page).toHaveURL(/\/signup$/);
  await expect(signupPage.accountInformationHeading).toBeVisible();
  await expect(signupPage.addressInformationHeading).toBeVisible();
  await expect(signupPage.nameInput).toHaveValue(newUser.name);
  await expect(signupPage.emailInput).toHaveValue(newUser.email);
  await expect(signupPage.emailInput).toBeDisabled();

  await signupPage.fillAccountDetails(newUser, { newsletter: true, specialOffers: true });
  await expect(signupPage.newsletterCheckbox).toBeChecked();
  await expect(signupPage.specialOffersCheckbox).toBeChecked();

  await signupPage.createAccount();
  await expect(page).toHaveURL(/\/account_created$/);
  await expect(accountStatusPage.accountCreatedHeading).toBeVisible();
  await expect(accountStatusPage.accountCreatedMessage).toBeVisible();

  await accountStatusPage.continue();
  await expect(page).toHaveURL(/\/$/);
  await expect(header.loggedInAs(newUser.name)).toBeVisible();
  await expect(header.logoutLink).toBeVisible();
  await expect(header.deleteAccountLink).toBeVisible();
  await expect(header.signupLoginLink).toBeHidden();

  await header.deleteAccount();
  await expect(page).toHaveURL(/\/delete_account$/);
  await expect(accountStatusPage.accountDeletedHeading).toBeVisible();
  await expect(accountStatusPage.accountDeletedMessage).toBeVisible();

  await accountStatusPage.continue();
  await expect(page).toHaveURL(/\/$/);
  await expect(header.signupLoginLink).toBeVisible();
  await expect(header.loggedInUser).toBeHidden();
});
