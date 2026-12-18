import { expect, test } from '@fixtures';
import { SAMPLE_UPLOAD_FILE } from '@utils/data/files';
import { buildContactMessage } from '@utils/data/userFactory';

test('TC06 Contact Us Form', async ({ page, homePage, contactUsPage }) => {
  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await homePage.header.goToContactUs();
  await expect(page).toHaveURL(/\/contact_us$/);
  await expect(contactUsPage.contactUsHeading).toBeVisible();
  await expect(contactUsPage.getInTouchHeading).toBeVisible();
  await expect(contactUsPage.feedbackHeading).toBeVisible();

  const message = buildContactMessage();
  await contactUsPage.fillForm(message, SAMPLE_UPLOAD_FILE);
  await expect(contactUsPage.nameInput).toHaveValue(message.name);
  await expect(contactUsPage.emailInput).toHaveValue(message.email);
  await expect(contactUsPage.subjectInput).toHaveValue(message.subject);
  await expect(contactUsPage.messageInput).toHaveValue(message.message);
  await expect(contactUsPage.uploadFileInput).toHaveValue(/sample-upload\.txt$/);

  const dialog = await contactUsPage.submit();
  expect(dialog).toEqual({ type: 'confirm', message: 'Press OK to proceed!' });
  await expect(contactUsPage.successMessage).toBeVisible();
  await expect(page).toHaveURL(/\/contact_us$/);
  await expect(contactUsPage.homeButton).toBeVisible();

  await contactUsPage.goHome();
  await expect(page).toHaveURL(/\/$/);
  await expect(homePage.isLoaded()).toBeVisible();
});
