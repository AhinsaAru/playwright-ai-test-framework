import type { Locator, Page } from '@playwright/test';

/** "Added!" modal shown after adding a product to the cart from a product list or detail page. */
export class CartModal {
  readonly root: Locator;
  readonly title: Locator;
  readonly message: Locator;
  readonly viewCartLink: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    this.root = page.locator('#cartModal');
    this.title = this.root.getByRole('heading', { name: 'Added!' });
    this.message = this.root.getByText('Your product has been added to cart.');
    this.viewCartLink = this.root.getByRole('link', { name: 'View Cart' });
    this.continueShoppingButton = this.root.getByRole('button', { name: 'Continue Shopping' });
  }

  async viewCart(): Promise<void> {
    await this.viewCartLink.click();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }
}
