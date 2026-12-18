import type { Download, Locator, Page } from '@playwright/test';
import type { PaymentCard } from '@utils/types';
import { BasePage } from './BasePage';

/** /payment card form and the /payment_done confirmation that follows it. */
export class PaymentPage extends BasePage {
  readonly paymentHeading: Locator;
  readonly nameOnCardInput: Locator;
  readonly cardNumberInput: Locator;
  readonly cvcInput: Locator;
  readonly expiryMonthInput: Locator;
  readonly expiryYearInput: Locator;
  readonly payAndConfirmButton: Locator;
  readonly orderSuccessMessage: Locator;
  readonly orderPlacedHeading: Locator;
  readonly orderConfirmedMessage: Locator;
  readonly downloadInvoiceButton: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.paymentHeading = page.getByRole('heading', { name: 'Payment', exact: true });
    this.nameOnCardInput = page.getByTestId('name-on-card');
    this.cardNumberInput = page.getByTestId('card-number');
    this.cvcInput = page.getByTestId('cvc');
    this.expiryMonthInput = page.getByTestId('expiry-month');
    this.expiryYearInput = page.getByTestId('expiry-year');
    this.payAndConfirmButton = page.getByTestId('pay-button');
    // Hidden in the card form; an inline script un-hides it on submit, but the submit is not stopped,
    // so it is on screen only for the few milliseconds before /payment_done loads.
    this.orderSuccessMessage = page.getByText('Your order has been placed successfully!');
    this.orderPlacedHeading = page.getByTestId('order-placed');
    this.orderConfirmedMessage = page.getByText('Congratulations! Your order has been confirmed!');
    this.downloadInvoiceButton = page.getByRole('link', { name: 'Download Invoice' });
    this.continueButton = page.getByTestId('continue-button');
  }

  isLoaded(): Locator {
    return this.paymentHeading;
  }

  async payAndConfirm(card: PaymentCard): Promise<void> {
    await this.nameOnCardInput.fill(card.nameOnCard);
    await this.cardNumberInput.fill(card.cardNumber);
    await this.cvcInput.fill(card.cvc);
    await this.expiryMonthInput.fill(card.expiryMonth);
    await this.expiryYearInput.fill(card.expiryYear);
    await this.payAndConfirmButton.click();
  }

  /** Clicks "Download Invoice" and returns the download it starts. */
  async downloadInvoice(): Promise<Download> {
    const downloadPromise = this.page.waitForEvent('download');
    await this.downloadInvoiceButton.click();
    return downloadPromise;
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }
}
