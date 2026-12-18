import { expect, test } from '@fixtures';
import { uniqueEmail } from '@utils/data/userFactory';

test.describe('TC03: Login User with incorrect email and password', () => {
  test('shows an error for unknown credentials', async ({ homePage, loginSignupPage }) => {
    await homePage.open();
    await expect(homePage.isLoaded()).toBeVisible();

    await homePage.header.goToSignupLogin();
    await expect(loginSignupPage.loginHeading).toBeVisible();

    await loginSignupPage.login(uniqueEmail('no-such-user'), 'not-a-real-password');
    await expect(loginSignupPage.loginError).toBeVisible();
    await expect(homePage.header.loggedInUser).toBeHidden();
  });
});
