import { expect } from '@playwright/test';
import type { Product, User } from '@utils/types';

/** Asymmetric matchers describing API payload shapes, for use with toMatchObject/toEqual. */

export const productShape = {
  id: expect.any(Number),
  name: expect.any(String),
  price: expect.stringMatching(/^Rs\. \d+$/),
  brand: expect.any(String),
  category: {
    usertype: { usertype: expect.any(String) },
    category: expect.any(String),
  },
};

export const brandShape = {
  id: expect.any(Number),
  brand: expect.any(String),
};

/** Standard API messages, as published on https://automationexercise.com/api_list. */
export const ApiMessage = {
  methodNotSupported: 'This request method is not supported.',
  searchParamMissing: 'Bad request, search_product parameter is missing in POST request.',
  loginParamMissing: 'Bad request, email or password parameter is missing in POST request.',
  userExists: 'User exists!',
  userNotFound: 'User not found!',
  userCreated: 'User created!',
  userUpdated: 'User updated!',
  accountDeleted: 'Account deleted!',
  accountNotFound: 'Account not found!',
  emailNotFound: 'Account not found with this email, try another email!',
} as const;

/**
 * The exact `user` object getUserDetailByEmail returns for an account built from `user`.
 * The API stores but does not return the mobile number, and adds a numeric id.
 */
export function expectedUserDetail(user: User): Record<string, unknown> {
  return {
    id: expect.any(Number),
    name: user.name,
    email: user.email,
    title: user.title,
    birth_day: user.birthDay,
    birth_month: user.birthMonth,
    birth_year: user.birthYear,
    first_name: user.firstName,
    last_name: user.lastName,
    company: user.company,
    address1: user.address1,
    address2: user.address2,
    country: user.country,
    state: user.state,
    city: user.city,
    zipcode: user.zipcode,
  };
}

/**
 * True when a search result is relevant to the term: the site matches it against the product
 * name and category, ignoring case, spaces and punctuation ("tshirt" matches "Men Tshirt").
 */
export function matchesSearchTerm(product: Product, term: string): boolean {
  const letters = (text: string): string => text.toLowerCase().replace(/[^a-z0-9]/g, '');
  const haystack = letters(
    `${product.name} ${product.category.category} ${product.category.usertype.usertype}`,
  );
  return haystack.includes(letters(term));
}
