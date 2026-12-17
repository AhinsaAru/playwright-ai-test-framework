import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { CartModal } from './components/CartModal';

/** /products, plus the search, category and brand listings that reuse the same layout. */
export class ProductsPage extends BasePage {
  readonly allProductsHeading: Locator;
  readonly searchedProductsHeading: Locator;
  /** Listing title, e.g. "All Products", "Women - Dress Products", "Brand - Polo Products". */
  readonly listingTitle: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly categorySidebar: Locator;
  readonly brandsSidebar: Locator;
  readonly cartModal: CartModal;

  constructor(page: Page) {
    super(page);
    this.allProductsHeading = page.getByRole('heading', { name: 'All Products' });
    this.searchedProductsHeading = page.getByRole('heading', { name: 'Searched Products' });
    this.listingTitle = page.locator('.features_items h2.title');
    this.searchInput = page.getByPlaceholder('Search Product');
    // Icon-only button: no accessible name or data-qa attribute, so CSS id is used.
    this.searchButton = page.locator('#submit_search');
    this.productCards = page.locator('.features_items .product-image-wrapper');
    this.productNames = page.locator('.features_items .productinfo p');
    this.categorySidebar = page.locator('#accordian');
    this.brandsSidebar = page.locator('.brands-name');
    this.cartModal = new CartModal(page);
  }

  async open(): Promise<void> {
    await this.goto('/products');
  }

  isLoaded(): Locator {
    return this.allProductsHeading;
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  productCard(name: string): Locator {
    return this.productCards.filter({ has: this.page.getByText(name, { exact: true }) }).first();
  }

  async addProductToCart(name: string): Promise<void> {
    await this.productCard(name).locator('.productinfo').getByText('Add to cart').click();
  }

  /** Adds the product at `index` (0-based) in the current listing. */
  async addProductToCartByIndex(index: number): Promise<void> {
    await this.productCards.nth(index).locator('.productinfo').getByText('Add to cart').click();
  }

  async viewProduct(name: string): Promise<void> {
    await this.productCard(name).getByRole('link', { name: 'View Product' }).click();
  }

  async viewProductByIndex(index: number): Promise<void> {
    await this.productCards.nth(index).getByRole('link', { name: 'View Product' }).click();
  }

  /** Category names are "Women", "Men", "Kids"; sub-categories e.g. "Dress", "Tshirts". */
  async openCategory(category: string, subCategory: string): Promise<void> {
    await this.categorySidebar.getByRole('link', { name: category }).click();
    await this.categorySidebar.locator(`#${category}`).getByRole('link', { name: subCategory }).click();
  }

  async openBrand(brand: string): Promise<void> {
    await this.brandsSidebar.getByRole('link', { name: brand }).click();
  }
}
