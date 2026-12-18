import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** /view_cart: cart table, remove buttons and "Proceed To Checkout" (with its login modal). */
export class CartPage extends BasePage {
  readonly breadcrumb: Locator;
  readonly cartTable: Locator;
  readonly cartRows: Locator;
  readonly emptyCartMessage: Locator;
  readonly proceedToCheckoutButton: Locator;
  readonly checkoutModal: Locator;
  readonly checkoutModalRegisterLoginLink: Locator;
  readonly checkoutModalContinueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.breadcrumb = page.locator('.breadcrumb');
    this.cartTable = page.locator('#cart_info_table');
    this.cartRows = this.cartTable.locator('tbody tr');
    this.emptyCartMessage = page.getByText('Cart is empty!');
    this.proceedToCheckoutButton = page.getByText('Proceed To Checkout');
    this.checkoutModal = page.locator('#checkoutModal');
    this.checkoutModalRegisterLoginLink = this.checkoutModal.getByRole('link', {
      name: 'Register / Login',
    });
    this.checkoutModalContinueButton = this.checkoutModal.getByRole('button', {
      name: 'Continue On Cart',
    });
  }

  async open(): Promise<void> {
    await this.goto('/view_cart');
  }

  isLoaded(): Locator {
    return this.breadcrumb.getByText('Shopping Cart');
  }

  row(productName: string): Locator {
    return this.cartRows.filter({
      has: this.page.getByRole('link', { name: productName, exact: true }),
    });
  }

  rowPrice(productName: string): Locator {
    return this.row(productName).locator('.cart_price');
  }

  rowQuantity(productName: string): Locator {
    return this.row(productName).locator('.cart_quantity');
  }

  rowTotal(productName: string): Locator {
    return this.row(productName).locator('.cart_total_price');
  }

  async removeProduct(productName: string): Promise<void> {
    // cart.js attaches the remove handler at the end of <body>; a click before that does nothing.
    await this.waitForScripts();
    // Icon-only "x" link with no accessible name, so its CSS class is used.
    await this.row(productName).locator('.cart_quantity_delete').click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.proceedToCheckoutButton.click();
  }

  /** For a logged-out user: open /login from the "Checkout" modal. */
  async goToRegisterLoginFromCheckoutModal(): Promise<void> {
    await this.checkoutModalRegisterLoginLink.click();
  }
}
