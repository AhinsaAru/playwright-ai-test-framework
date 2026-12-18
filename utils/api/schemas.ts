import { expect } from '@playwright/test';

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
} as const;
