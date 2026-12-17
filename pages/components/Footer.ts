import type { Locator, Page } from '@playwright/test';

/** Footer with the newsletter subscription form, shown on every page. */
export class Footer {
  readonly root: Locator;
  readonly subscriptionHeading: Locator;
  readonly subscriptionEmailInput: Locator;
  readonly subscribeButton: Locator;
  readonly subscriptionSuccessMessage: Locator;

  constructor(page: Page) {
    this.root = page.locator('#footer');
    this.subscriptionHeading = this.root.getByRole('heading', { name: 'Subscription' });
    this.subscriptionEmailInput = this.root.getByPlaceholder('Your email address');
    // Icon-only button: no accessible name, label or data-qa attribute, so CSS id is used.
    this.subscribeButton = this.root.locator('#subscribe');
    this.subscriptionSuccessMessage = this.root.getByText('You have been successfully subscribed!');
  }

  async subscribe(email: string): Promise<void> {
    await this.subscriptionEmailInput.fill(email);
    await this.subscribeButton.click();
  }
}
