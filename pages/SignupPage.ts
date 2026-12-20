import type { Locator, Page } from '@playwright/test';
import type { Title, User } from '@utils/types';
import { BasePage } from './BasePage';

/** /signup: "Enter Account Information" and "Address Information" form. */
export class SignupPage extends BasePage {
  readonly accountInformationHeading: Locator;
  readonly addressInformationHeading: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly daySelect: Locator;
  readonly monthSelect: Locator;
  readonly yearSelect: Locator;
  readonly newsletterCheckbox: Locator;
  readonly specialOffersCheckbox: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly companyInput: Locator;
  readonly address1Input: Locator;
  readonly address2Input: Locator;
  readonly countrySelect: Locator;
  readonly stateInput: Locator;
  readonly cityInput: Locator;
  readonly zipcodeInput: Locator;
  readonly mobileNumberInput: Locator;
  readonly createAccountButton: Locator;

  constructor(page: Page) {
    super(page);
    this.accountInformationHeading = page.getByRole('heading', {
      name: 'Enter Account Information',
    });
    this.addressInformationHeading = page.getByRole('heading', { name: 'Address Information' });
    this.nameInput = page.getByTestId('name');
    this.emailInput = page.getByTestId('email');
    this.passwordInput = page.getByTestId('password');
    this.daySelect = page.getByTestId('days');
    this.monthSelect = page.getByTestId('months');
    this.yearSelect = page.getByTestId('years');
    this.newsletterCheckbox = page.getByLabel('Sign up for our newsletter!');
    this.specialOffersCheckbox = page.getByLabel('Receive special offers from our partners!');
    this.firstNameInput = page.getByTestId('first_name');
    this.lastNameInput = page.getByTestId('last_name');
    this.companyInput = page.getByTestId('company');
    this.address1Input = page.getByTestId('address');
    this.address2Input = page.getByTestId('address2');
    this.countrySelect = page.getByTestId('country');
    this.stateInput = page.getByTestId('state');
    this.cityInput = page.getByTestId('city');
    this.zipcodeInput = page.getByTestId('zipcode');
    this.mobileNumberInput = page.getByTestId('mobile_number');
    this.createAccountButton = page.getByTestId('create-account');
  }

  isLoaded(): Locator {
    return this.accountInformationHeading;
  }

  /** Radio labels are "Mr." and "Mrs."; their values are "Mr" and "Mrs". */
  titleRadio(title: Title): Locator {
    return this.page.getByLabel(`${title}.`, { exact: true });
  }

  /** Fills every field. Name and email are pre-filled from the signup step and left unchanged. */
  async fillAccountDetails(
    user: User,
    options: { newsletter?: boolean; specialOffers?: boolean } = {},
  ): Promise<void> {
    await this.titleRadio(user.title).check();
    await this.passwordInput.fill(user.password);
    await this.daySelect.selectOption(user.birthDay);
    await this.monthSelect.selectOption(user.birthMonth);
    await this.yearSelect.selectOption(user.birthYear);
    if (options.newsletter) await this.newsletterCheckbox.check();
    if (options.specialOffers) await this.specialOffersCheckbox.check();
    await this.firstNameInput.fill(user.firstName);
    await this.lastNameInput.fill(user.lastName);
    await this.companyInput.fill(user.company);
    await this.address1Input.fill(user.address1);
    await this.address2Input.fill(user.address2);
    await this.countrySelect.selectOption(user.country);
    await this.stateInput.fill(user.state);
    await this.cityInput.fill(user.city);
    await this.zipcodeInput.fill(user.zipcode);
    await this.mobileNumberInput.fill(user.mobileNumber);
  }

  async createAccount(): Promise<void> {
    await this.createAccountButton.click();
  }
}
