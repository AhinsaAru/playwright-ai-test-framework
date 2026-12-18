import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { CartModal } from './components/CartModal';

export class HomePage extends BasePage {
  readonly carouselTitle: Locator;
  readonly featuresItemsHeading: Locator;
  readonly featuresItems: Locator;
  readonly recommendedItemsHeading: Locator;
  readonly recommendedItems: Locator;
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
    this.featuresItemsHeading = page.getByRole('heading', { name: 'Features Items' });
    this.featuresItems = page.locator('.features_items .product-image-wrapper');
    this.recommendedItemsHeading = page.getByRole('heading', { name: 'Recommended Items' });
    this.recommendedItems = page.locator('.recommended_items .productinfo');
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
    await this.featureProduct(name).locator('.productinfo').getByText('Add to cart').click();
  }

  async viewFeatureProduct(name: string): Promise<void> {
    await this.featureProduct(name).getByRole('link', { name: 'View Product' }).click();
  }

  /** Recommended items are a carousel; only the visible slide's buttons can be clicked. */
  async addRecommendedProductToCart(name: string): Promise<void> {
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
    await this.categoryToggle(category).click();
    await this.subCategoryLink(category, subCategory).click();
  }

  async openBrand(brand: string): Promise<void> {
    await this.brandsSidebar.getByRole('link', { name: brand }).click();
  }
}
