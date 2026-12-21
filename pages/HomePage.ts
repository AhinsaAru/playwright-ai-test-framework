import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { CartModal } from './components/CartModal';

export class HomePage extends BasePage {
  readonly carouselTitle: Locator;
  /** Heading of the carousel slide currently shown; all 3 slides share the same text. */
  readonly activeCarouselTitle: Locator;
  readonly featuresItemsHeading: Locator;
  readonly featuresItems: Locator;
  readonly recommendedItemsHeading: Locator;
  readonly recommendedItems: Locator;
  /** Products in the carousel slide currently shown (3 of the 6). */
  readonly activeRecommendedItems: Locator;
  readonly featuresItemNames: Locator;
  readonly categoryHeading: Locator;
  readonly categorySidebar: Locator;
  readonly brandsSidebar: Locator;
  readonly cartModal: CartModal;

  constructor(page: Page) {
    super(page);
    this.carouselTitle = page
      .locator('#slider')
      .getByRole('heading', { name: 'Full-Fledged practice website for Automation Engineers' })
      .first();
    this.activeCarouselTitle = page
      .locator('#slider-carousel .item.active')
      .getByRole('heading', { name: 'Full-Fledged practice website for Automation Engineers' });
    this.featuresItemsHeading = page.getByRole('heading', { name: 'Features Items' });
    this.featuresItems = page.locator('.features_items .product-image-wrapper');
    this.recommendedItemsHeading = page.getByRole('heading', { name: 'Recommended Items' });
    this.recommendedItems = page.locator('.recommended_items .productinfo');
    this.activeRecommendedItems = page.locator(
      '#recommended-item-carousel .item.active .productinfo',
    );
    this.featuresItemNames = this.featuresItems.locator('.productinfo p');
    this.categoryHeading = page.getByRole('heading', { name: 'Category' });
    this.categorySidebar = page.locator('#accordian');
    this.brandsSidebar = page.locator('.brands-name');
    this.cartModal = new CartModal(page);
  }

  async open(): Promise<void> {
    await this.goto('/');
  }

  /** Page-loaded check: the "Features Items" heading, which only the home page shows. */
  isLoaded(): Locator {
    return this.featuresItemsHeading;
  }

  featureProduct(name: string): Locator {
    return this.featuresItems.filter({ has: this.page.getByText(name, { exact: true }) }).first();
  }

  async addFeatureProductToCart(name: string): Promise<void> {
    await this.waitForScripts();
    await this.featureProduct(name).locator('.productinfo').getByText('Add to cart').click();
  }

  async viewFeatureProduct(name: string): Promise<void> {
    await this.featureProduct(name).getByRole('link', { name: 'View Product' }).click();
  }

  async viewFeatureProductByIndex(index: number): Promise<void> {
    await this.featuresItems.nth(index).getByRole('link', { name: 'View Product' }).click();
  }

  /**
   * Adds the first product of the carousel's active slide and returns its name. The product is
   * pinned by its id first, so a slide change between reading and clicking cannot swap products.
   */
  async addFirstActiveRecommendedProductToCart(): Promise<string> {
    await this.waitForScripts();
    const productId = await this.activeRecommendedItems
      .first()
      .locator('.add-to-cart')
      .getAttribute('data-product-id');
    const item = this.recommendedItems.filter({
      has: this.page.locator(`.add-to-cart[data-product-id="${productId}"]`),
    });
    const name = (await item.locator('p').textContent())?.trim() ?? '';
    // If the carousel has moved on, the click auto-waits until the slide is shown again.
    await item.getByText('Add to cart').click();
    return name;
  }

  /** Recommended items are a carousel; only the visible slide's buttons can be clicked. */
  async addRecommendedProductToCart(name: string): Promise<void> {
    await this.waitForScripts();
    await this.recommendedItems
      .filter({ has: this.page.getByText(name, { exact: true }) })
      .and(this.page.locator(':visible'))
      .first()
      .getByText('Add to cart')
      .click();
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

  async openCategory(category: string, subCategory: string): Promise<void> {
    await this.waitForScripts();
    await this.categoryToggle(category).click();
    await this.subCategoryLink(category, subCategory).click();
  }

  async openBrand(brand: string): Promise<void> {
    await this.brandsSidebar.getByRole('link', { name: brand }).click();
  }
}
