import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** /test_cases: list of the site's published test cases. */
export class TestCasesPage extends BasePage {
  readonly heading: Locator;
  readonly testCaseTitles: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Test Cases', exact: true });
    this.testCaseTitles = page.getByRole('heading', { name: /^Test Case \d+:/ });
  }

  async open(): Promise<void> {
    await this.goto('/test_cases');
  }

  isLoaded(): Locator {
    return this.heading;
  }
}
