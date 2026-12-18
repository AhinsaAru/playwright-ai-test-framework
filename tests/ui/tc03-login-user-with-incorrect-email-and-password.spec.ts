import { expect, test } from '@fixtures';
import { uniqueEmail } from '@utils/data/userFactory';

test('TC03 Login User with incorrect email and password', async ({
  page,
  homePage,
  loginSignupPage,
}) => {
  const { header } = homePage;

  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await header.goToSignupLogin();
  await expect(page).toHaveURL(/\/login$/);
  await expect(loginSignupPage.loginHeading).toBeVisible();

  await loginSignupPage.login(uniqueEmail('no-such-user'), 'WrongPass1');
  await expect(page).toHaveURL(/\/login$/);
  await expect(loginSignupPage.loginError).toHaveText('Your email or password is incorrect!');
  await expect(header.signupLoginLink).toBeVisible();
  await expect(header.loggedInUser).toBeHidden();
});
