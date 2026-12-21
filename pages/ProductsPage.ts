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
  /** One per card (the card's static part, not its hover overlay), like the three below. */
  readonly productPrices: Locator;
  readonly productAddToCartButtons: Locator;
  readonly productViewLinks: Locator;
  readonly categorySidebar: Locator;
  readonly brandsHeading: Locator;
  readonly brandsSidebar: Locator;
  readonly brandLinks: Locator;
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
    this.productPrices = page.locator('.features_items .productinfo h2');
    this.productAddToCartButtons = page
      .locator('.features_items .productinfo')
      .getByText('Add to cart');
    this.productViewLinks = this.productCards.getByRole('link', { name: 'View Product' });
    this.categorySidebar = page.locator('#accordian');
    this.brandsHeading = page.getByRole('heading', { name: 'Brands' });
    this.brandsSidebar = page.locator('.brands-name');
    this.brandLinks = this.brandsSidebar.getByRole('link');
    this.cartModal = new CartModal(page);
  }

  async open(): Promise<void> {
    await this.goto('/products');
  }

  isLoaded(): Locator {
    return this.allProductsHeading;
  }

  async search(term: string): Promise<void> {
    // The search button is type="button"; its only click handler is an inline script at the end
    // of <body>. Clicked before that script runs, it does nothing.
    await this.waitForScripts();
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  productCard(name: string): Locator {
    return this.productCards.filter({ has: this.page.getByText(name, { exact: true }) }).first();
  }

  async addProductToCart(name: string): Promise<void> {
    await this.waitForScripts();
    await this.productCard(name).locator('.productinfo').getByText('Add to cart').click();
  }

  /** Adds the product at `index` (0-based) in the current listing. */
  async addProductToCartByIndex(index: number): Promise<void> {
    await this.waitForScripts();
    await this.productCards.nth(index).locator('.productinfo').getByText('Add to cart').click();
  }

  /** Overlay that slides over a card on hover (hidden with display: none otherwise). */
  productOverlay(index: number): Locator {
    return this.productCards.nth(index).locator('.product-overlay');
  }

  async hoverProduct(index: number): Promise<void> {
    await this.productCards.nth(index).hover();
  }

  /** Clicks "Add to cart" inside the hover overlay; hovers first so the overlay is shown. */
  async addProductToCartFromOverlay(index: number): Promise<void> {
    await this.waitForScripts();
    await this.hoverProduct(index);
    await this.productOverlay(index).getByText('Add to cart').click();
  }

  async viewProduct(name: string): Promise<void> {
    await this.productCard(name).getByRole('link', { name: 'View Product' }).click();
  }

  async viewProductByIndex(index: number): Promise<void> {
    await this.productCards.nth(index).getByRole('link', { name: 'View Product' }).click();
  }

  /**
   * Panel toggle for "Women", "Men" or "Kids". Matched by href: a name match for "Men"
   * would also hit "Women".
   */
  categoryToggle(category: string): Locator {
    return this.categorySidebar.locator(`a[href="#${category}"]`);
  }

  /** Sub-category link inside a category panel, e.g. ("Women", "Dress"). */
  subCategoryLink(category: string, subCategory: string): Locator {
    return this.categorySidebar.locator(`#${category}`).getByRole('link', { name: subCategory });
  }

  /** Category names are "Women", "Men", "Kids"; sub-categories e.g. "Dress", "Tshirts". */
  async openCategory(category: string, subCategory: string): Promise<void> {
    await this.waitForScripts();
    await this.categoryToggle(category).click();
    await this.subCategoryLink(category, subCategory).click();
  }

  /** Brand link; its text includes the product count, e.g. "(6)Polo". */
  brandLink(brand: string): Locator {
    return this.brandsSidebar.getByRole('link', { name: brand });
  }

  /** Product count shown next to the brand in the sidebar. */
  async brandProductCount(brand: string): Promise<number> {
    const text = await this.brandLink(brand).locator('span').textContent();
    return Number(text?.replace(/\D/g, ''));
  }

  async openBrand(brand: string): Promise<void> {
    await this.brandLink(brand).click();
  }
}
