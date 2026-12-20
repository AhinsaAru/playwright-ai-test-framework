import type { Locator, Page } from '@playwright/test';
import { Footer } from './components/Footer';
import { Header } from './components/Header';

/** Shared behaviour for every page: header, footer, navigation and scrolling. */
export abstract class BasePage {
  readonly header: Header;
  readonly footer: Footer;
  /** Fixed "scroll to top" arrow in the bottom-right corner; shown only after scrolling down. */
  readonly scrollUpArrow: Locator;

  constructor(readonly page: Page) {
    this.header = new Header(page);
    this.footer = new Footer(page);
    // Icon-only link with no accessible name or data-qa attribute, so CSS id is used.
    this.scrollUpArrow = page.locator('#scrollUp');
  }

  /**
   * Navigates to a path relative to baseURL. Waits for DOMContentLoaded rather than `load`:
   * the site's own scripts are ready by then, while slow third-party resources can delay `load`.
   */
  async goto(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  /**
   * Waits until the site's scripts are attached. jQuery and the inline handlers (review form,
   * cart, subscription) load synchronously at the end of <body>, so forms are visible before
   * their handlers exist; DOMContentLoaded fires only after those scripts have run.
   */
  async waitForScripts(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Waits until the layout is final. Product images have no fixed size, so pages keep growing
   * after DOMContentLoaded (the home page goes from about 4,200 to 8,300 px); anything scrolled
   * into view before the `load` event can be pushed out of view again.
   */
  async waitForStableLayout(): Promise<void> {
    await this.page.waitForLoadState('load');
  }

  async scrollToBottom(): Promise<void> {
    await this.waitForStableLayout();
    await this.footer.root.scrollIntoViewIfNeeded();
  }

  /** Scrolls back to the top the way a user would, with the mouse wheel (not the scroll-up arrow). */
  async scrollToTop(): Promise<void> {
    await this.waitForStableLayout();
    const height = await this.page.evaluate(() => document.documentElement.scrollHeight);
    await this.page.mouse.move(640, 360);
    await this.page.mouse.wheel(0, -height);
  }

  /** Current vertical scroll position in CSS pixels. */
  async scrollY(): Promise<number> {
    return this.page.evaluate(() => window.scrollY);
  }

  async clickScrollUpArrow(): Promise<void> {
    await this.scrollUpArrow.click();
  }
}
