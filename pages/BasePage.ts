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

  async scrollToBottom(): Promise<void> {
    await this.footer.root.scrollIntoViewIfNeeded();
  }

  async scrollToTop(): Promise<void> {
    await this.header.root.scrollIntoViewIfNeeded();
  }

  async clickScrollUpArrow(): Promise<void> {
    await this.scrollUpArrow.click();
  }
}
