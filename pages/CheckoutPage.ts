import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** /checkout: address details, order review, comment and "Place Order". */
export class CheckoutPage extends BasePage {
  readonly addressDetailsHeading: Locator;
  readonly reviewOrderHeading: Locator;
  readonly deliveryAddress: Locator;
  readonly billingAddress: Locator;
  readonly orderRows: Locator;
  readonly totalAmount: Locator;
  readonly commentInput: Locator;
  readonly placeOrderButton: Locator;

  constructor(page: Page) {
    super(page);
    this.addressDetailsHeading = page.getByRole('heading', { name: 'Address Details' });
    this.reviewOrderHeading = page.getByRole('heading', { name: 'Review Your Order' });
    this.deliveryAddress = page.locator('#address_delivery');
    this.billingAddress = page.locator('#address_invoice');
    this.orderRows = page.locator('#cart_info tbody tr[id^="product-"]');
    this.totalAmount = page
      .locator('#cart_info tbody tr')
      .filter({ hasText: 'Total Amount' })
      .locator('.cart_total_price');
    this.commentInput = page.locator('#ordermsg').getByRole('textbox');
    this.placeOrderButton = page.getByRole('link', { name: 'Place Order' });
  }

  /** One <li> per address line, heading first ("Your delivery address"). */
  get deliveryAddressLines(): Locator {
    return this.deliveryAddress.locator('li');
  }

  get billingAddressLines(): Locator {
    return this.billingAddress.locator('li');
  }

  orderRow(productName: string): Locator {
    return this.orderRows.filter({
      has: this.page.getByRole('link', { name: productName, exact: true }),
    });
  }

  orderRowPrice(productName: string): Locator {
    return this.orderRow(productName).locator('.cart_price');
  }

  orderRowQuantity(productName: string): Locator {
    return this.orderRow(productName).locator('.cart_quantity');
  }

  async open(): Promise<void> {
    await this.goto('/checkout');
  }

  isLoaded(): Locator {
    return this.addressDetailsHeading;
  }

  async addComment(comment: string): Promise<void> {
    await this.commentInput.fill(comment);
  }

  async placeOrder(): Promise<void> {
    await this.placeOrderButton.click();
  }
}
