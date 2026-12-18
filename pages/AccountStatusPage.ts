import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Confirmation pages shown after creating (/account_created) or deleting (/delete_account) an account. */
export class AccountStatusPage extends BasePage {
  readonly accountCreatedHeading: Locator;
  readonly accountCreatedMessage: Locator;
  readonly accountDeletedHeading: Locator;
  readonly accountDeletedMessage: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.accountCreatedHeading = page.getByTestId('account-created');
    this.accountCreatedMessage = page.getByText(
      'Congratulations! Your new account has been successfully created!',
    );
    this.accountDeletedHeading = page.getByTestId('account-deleted');
    this.accountDeletedMessage = page.getByText('Your account has been permanently deleted!');
    this.continueButton = page.getByTestId('continue-button');
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }
}
