import type { Locator, Page } from '@playwright/test';

/** Top navigation bar shown on every page. */
export class Header {
  readonly root: Locator;
  readonly logo: Locator;
  readonly homeLink: Locator;
  readonly productsLink: Locator;
  readonly cartLink: Locator;
  readonly signupLoginLink: Locator;
  readonly logoutLink: Locator;
  readonly deleteAccountLink: Locator;
  readonly testCasesLink: Locator;
  readonly apiTestingLink: Locator;
  readonly videoTutorialsLink: Locator;
  readonly contactUsLink: Locator;
  /** "Logged in as <name>" entry; present only while a user is logged in. */
  readonly loggedInUser: Locator;

  constructor(page: Page) {
    this.root = page.locator('#header');
    this.logo = this.root.getByRole('img', { name: 'Website for automation practice' });
    const nav = this.root.locator('.shop-menu');
    this.homeLink = nav.getByRole('link', { name: 'Home' });
    this.productsLink = nav.getByRole('link', { name: 'Products' });
    this.cartLink = nav.getByRole('link', { name: 'Cart' });
    this.signupLoginLink = nav.getByRole('link', { name: 'Signup / Login' });
    this.logoutLink = nav.getByRole('link', { name: 'Logout' });
    this.deleteAccountLink = nav.getByRole('link', { name: 'Delete Account' });
    this.testCasesLink = nav.getByRole('link', { name: 'Test Cases' });
    this.apiTestingLink = nav.getByRole('link', { name: 'API Testing' });
    this.videoTutorialsLink = nav.getByRole('link', { name: 'Video Tutorials' });
    this.contactUsLink = nav.getByRole('link', { name: 'Contact us' });
    this.loggedInUser = nav.getByText('Logged in as');
  }

  /** "Logged in as <name>" for a specific user. */
  loggedInAs(name: string): Locator {
    return this.root.locator('.shop-menu li').filter({ hasText: `Logged in as ${name}` });
  }

  async goToHome(): Promise<void> {
    await this.homeLink.click();
  }

  async goToProducts(): Promise<void> {
    await this.productsLink.click();
  }

  async goToCart(): Promise<void> {
    await this.cartLink.click();
  }

  async goToSignupLogin(): Promise<void> {
    await this.signupLoginLink.click();
  }

  async goToTestCases(): Promise<void> {
    await this.testCasesLink.click();
  }

  async goToContactUs(): Promise<void> {
    await this.contactUsLink.click();
  }

  async logout(): Promise<void> {
    await this.logoutLink.click();
  }

  async deleteAccount(): Promise<void> {
    await this.deleteAccountLink.click();
  }
}
