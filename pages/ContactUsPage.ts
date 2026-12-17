import type { Locator, Page } from '@playwright/test';
import type { ContactMessage } from '@utils/types';
import { BasePage } from './BasePage';

/** /contact_us: "Get In Touch" form. Submitting opens a native confirm dialog. */
export class ContactUsPage extends BasePage {
  readonly getInTouchHeading: Locator;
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
    this.getInTouchHeading = page.getByRole('heading', { name: 'Get In Touch' });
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

  /** Clicks Submit and accepts the "Press OK to proceed!" confirm dialog. */
  async submit(): Promise<void> {
    this.page.once('dialog', (dialog) => void dialog.accept());
    await this.submitButton.click();
  }

  async goHome(): Promise<void> {
    await this.homeButton.click();
  }
}
