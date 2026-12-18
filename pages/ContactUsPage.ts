import type { Locator, Page } from '@playwright/test';
import type { ContactMessage } from '@utils/types';
import { BasePage } from './BasePage';

/** /contact_us: "Get In Touch" form. Submitting opens a native confirm dialog. */
export class ContactUsPage extends BasePage {
  readonly contactUsHeading: Locator;
  readonly getInTouchHeading: Locator;
  readonly feedbackHeading: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly subjectInput: Locator;
  readonly messageInput: Locator;
  readonly uploadFileInput: Locator;
  readonly submitButton: Locator;
  readonly successMessage: Locator;
  readonly homeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.contactUsHeading = page.getByRole('heading', { name: 'Contact Us', exact: true });
    this.getInTouchHeading = page.getByRole('heading', { name: 'Get In Touch' });
    this.feedbackHeading = page.getByRole('heading', { name: 'Feedback For Us' });
    this.nameInput = page.getByTestId('name');
    this.emailInput = page.getByTestId('email');
    this.subjectInput = page.getByTestId('subject');
    this.messageInput = page.getByTestId('message');
    // File input has no label, placeholder or data-qa attribute.
    this.uploadFileInput = page.locator('input[name="upload_file"]');
    this.submitButton = page.getByTestId('submit-button');
    // Scoped: the footer's hidden #success-subscribe box repeats the same text after submit.
    this.successMessage = page
      .locator('#contact-page')
      .getByText('Success! Your details have been submitted successfully.');
    this.homeButton = page.locator('#form-section').getByRole('link', { name: 'Home' });
  }

  async open(): Promise<void> {
    await this.goto('/contact_us');
  }

  isLoaded(): Locator {
    return this.getInTouchHeading;
  }

  async fillForm(message: ContactMessage, filePath?: string): Promise<void> {
    await this.nameInput.fill(message.name);
    await this.emailInput.fill(message.email);
    await this.subjectInput.fill(message.subject);
    await this.messageInput.fill(message.message);
    if (filePath) await this.uploadFileInput.setInputFiles(filePath);
  }

  /**
   * Clicks Submit and accepts the native confirm dialog ("Press OK to proceed!"), returning its
   * type and message for the test to assert. The confirm() handler is an inline script at the end
   * of <body>; before it runs the form submits natively and no dialog opens, so wait for it.
   */
  async submit(): Promise<{ type: string; message: string }> {
    await this.waitForScripts();
    const dialogPromise = this.page.waitForEvent('dialog');
    const click = this.submitButton.click();
    const dialog = await dialogPromise;
    const seen = { type: dialog.type(), message: dialog.message() };
    await dialog.accept();
    await click;
    return seen;
  }

  async goHome(): Promise<void> {
    await this.homeButton.click();
  }
}
