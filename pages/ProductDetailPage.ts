import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { CartModal } from './components/CartModal';

/** /product_details/<id>: product information, quantity, add to cart and review form. */
export class ProductDetailPage extends BasePage {
  readonly productInformation: Locator;
  readonly productName: Locator;
  readonly category: Locator;
  readonly price: Locator;
  readonly availability: Locator;
  readonly condition: Locator;
  readonly brand: Locator;
  readonly quantityInput: Locator;
  readonly addToCartButton: Locator;
  readonly writeYourReviewTab: Locator;
  readonly writeYourReviewTabItem: Locator;
  readonly reviewNameInput: Locator;
  readonly reviewEmailInput: Locator;
  readonly reviewTextInput: Locator;
  readonly submitReviewButton: Locator;
  readonly reviewSuccessMessage: Locator;
  readonly cartModal: CartModal;

  constructor(page: Page) {
    super(page);
    this.productInformation = page.locator('.product-information');
    this.productName = this.productInformation.getByRole('heading', { level: 2 });
    this.category = this.productInformation.getByText('Category:');
    this.price = this.productInformation.getByText(/^Rs\. \d+$/);
    this.availability = this.productInformation.locator('p').filter({ hasText: 'Availability:' });
    this.condition = this.productInformation.locator('p').filter({ hasText: 'Condition:' });
    this.brand = this.productInformation.locator('p').filter({ hasText: 'Brand:' });
    // The "Quantity:" label is not associated with the input, so CSS id is used.
    this.quantityInput = page.locator('#quantity');
    this.addToCartButton = this.productInformation.getByRole('button', { name: 'Add to cart' });
    this.writeYourReviewTab = page.getByRole('link', { name: 'Write Your Review' });
    // Bootstrap marks the selected tab with class "active" on its <li>.
    this.writeYourReviewTabItem = page
      .locator('.nav-tabs li')
      .filter({ has: this.writeYourReviewTab });
    this.reviewNameInput = page.getByPlaceholder('Your Name', { exact: true });
    this.reviewEmailInput = page.getByPlaceholder('Email Address', { exact: true });
    this.reviewTextInput = page.getByPlaceholder('Add Review Here!');
    this.submitReviewButton = page.locator('#review-form').getByRole('button', { name: 'Submit' });
    this.reviewSuccessMessage = page.getByText('Thank you for your review.');
    this.cartModal = new CartModal(page);
  }

  async open(productId: number): Promise<void> {
    await this.goto(`/product_details/${productId}`);
  }

  isLoaded(): Locator {
    return this.productInformation;
  }

  async setQuantity(quantity: number): Promise<void> {
    await this.quantityInput.fill(String(quantity));
  }

  async addToCart(quantity?: number): Promise<void> {
    if (quantity !== undefined) await this.setQuantity(quantity);
    await this.waitForScripts();
    await this.addToCartButton.click();
  }

  async submitReview(name: string, email: string, review: string): Promise<void> {
    // Without the inline submit handler the form posts natively and the page reloads.
    await this.waitForScripts();
    await this.reviewNameInput.fill(name);
    await this.reviewEmailInput.fill(email);
    await this.reviewTextInput.fill(review);
    await this.submitReviewButton.click();
  }
}
