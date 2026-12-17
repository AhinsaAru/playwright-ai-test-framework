import { faker } from '@faker-js/faker';
import { COUNTRIES, type ContactMessage, type PaymentCard, type User } from '@utils/types';

/** Email that is unique across parallel workers and repeated runs (timestamp + random digits). */
export function uniqueEmail(prefix = 'pw'): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9.]/g, '') || 'pw';
  return `${safePrefix}.${Date.now()}${faker.string.numeric(4)}@example.com`.toLowerCase();
}

/** Builds a complete, unique test user. Pass overrides for fields a test cares about. */
export function buildUser(overrides: Partial<User> = {}): User {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const birthDate = faker.date.birthdate({ mode: 'age', min: 18, max: 70 });

  return {
    name: `${firstName} ${lastName}`,
    email: uniqueEmail(`${firstName}.${lastName}`),
    password: faker.internet.password({ length: 14, prefix: 'Aa1!' }),
    title: faker.helpers.arrayElement(['Mr', 'Mrs'] as const),
    birthDay: String(birthDate.getDate()),
    birthMonth: String(birthDate.getMonth() + 1),
    birthYear: String(birthDate.getFullYear()),
    firstName,
    lastName,
    company: faker.company.name(),
    address1: faker.location.streetAddress(),
    address2: faker.location.secondaryAddress(),
    country: faker.helpers.arrayElement(COUNTRIES),
    state: faker.location.state(),
    city: faker.location.city(),
    zipcode: faker.location.zipCode('#####'),
    mobileNumber: faker.string.numeric(10),
    ...overrides,
  };
}

/** Test card details; the site accepts any values. */
export function buildPaymentCard(nameOnCard: string): PaymentCard {
  const expiry = faker.date.future({ years: 5 });
  return {
    nameOnCard,
    cardNumber: faker.finance.creditCardNumber('visa').replace(/\D/g, ''),
    cvc: faker.finance.creditCardCVV(),
    expiryMonth: String(expiry.getMonth() + 1).padStart(2, '0'),
    expiryYear: String(expiry.getFullYear()),
  };
}

export function buildContactMessage(overrides: Partial<ContactMessage> = {}): ContactMessage {
  return {
    name: faker.person.fullName(),
    email: uniqueEmail('contact'),
    subject: faker.lorem.sentence({ min: 3, max: 6 }),
    message: faker.lorem.paragraph(),
    ...overrides,
  };
}
