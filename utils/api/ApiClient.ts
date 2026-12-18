import type { APIRequestContext, APIResponse } from '@playwright/test';
import type {
  ApiBody,
  ApiResponse,
  BrandsListBody,
  ProductsListBody,
  User,
  UserDetailBody,
} from '@utils/types';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';
type Form = Record<string, string>;

/**
 * Thin wrapper around the Automation Exercise API (https://automationexercise.com/api_list).
 * Requests are form-encoded. Every method returns the HTTP status and the parsed body,
 * because the API reports its real result in `body.responseCode`.
 * Relative paths resolve against the `baseURL` configured in playwright.config.ts.
 */
export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  /** API 1: GET all products. */
  productsList(): Promise<ApiResponse<ProductsListBody>> {
    return this.send('GET', '/api/productsList');
  }

  /** API 2: POST to products list (unsupported method; body responseCode 405). */
  postProductsList(): Promise<ApiResponse> {
    return this.send('POST', '/api/productsList');
  }

  /** API 3: GET all brands. */
  brandsList(): Promise<ApiResponse<BrandsListBody>> {
    return this.send('GET', '/api/brandsList');
  }

  /** API 4: PUT to brands list (unsupported method; body responseCode 405). */
  putBrandsList(): Promise<ApiResponse> {
    return this.send('PUT', '/api/brandsList');
  }

  /** API 5 / API 6: search products. Omit the term to send no `search_product` parameter. */
  searchProduct(term?: string): Promise<ApiResponse<ProductsListBody>> {
    const form = term === undefined ? undefined : { search_product: term };
    return this.send('POST', '/api/searchProduct', form);
  }

  /** API 7 / API 8 / API 10: verify login. Omit a field to leave that parameter out. */
  verifyLogin(credentials: { email?: string; password?: string }): Promise<ApiResponse> {
    const form: Form = {};
    if (credentials.email !== undefined) form.email = credentials.email;
    if (credentials.password !== undefined) form.password = credentials.password;
    return this.send('POST', '/api/verifyLogin', form);
  }

  /** API 9: DELETE to verify login (unsupported method; body responseCode 405). */
  deleteVerifyLogin(): Promise<ApiResponse> {
    return this.send('DELETE', '/api/verifyLogin');
  }

  /** API 11: create a user account (body responseCode 201). */
  createAccount(user: User): Promise<ApiResponse> {
    return this.send('POST', '/api/createAccount', ApiClient.toAccountForm(user));
  }

  /** API 12: delete a user account (body responseCode 200, or 404 if it does not exist). */
  deleteAccount(email: string, password: string): Promise<ApiResponse> {
    return this.send('DELETE', '/api/deleteAccount', { email, password });
  }

  /** API 13: update a user account. */
  updateAccount(user: User): Promise<ApiResponse> {
    return this.send('PUT', '/api/updateAccount', ApiClient.toAccountForm(user));
  }

  /** API 14: get user details by email. */
  getUserDetailByEmail(email: string): Promise<ApiResponse<UserDetailBody>> {
    return this.send('GET', '/api/getUserDetailByEmail', undefined, { email });
  }

  /** Maps a User to the parameter names the createAccount/updateAccount endpoints expect. */
  static toAccountForm(user: User): Form {
    return {
      name: user.name,
      email: user.email,
      password: user.password,
      title: user.title,
      birth_date: user.birthDay,
      birth_month: user.birthMonth,
      birth_year: user.birthYear,
      firstname: user.firstName,
      lastname: user.lastName,
      company: user.company,
      address1: user.address1,
      address2: user.address2,
      country: user.country,
      zipcode: user.zipcode,
      state: user.state,
      city: user.city,
      mobile_number: user.mobileNumber,
    };
  }

  private async send<TBody extends ApiBody = ApiBody>(
    method: Method,
    path: string,
    form?: Form,
    params?: Record<string, string>,
  ): Promise<ApiResponse<TBody>> {
    const response = await this.request.fetch(path, { method, form, params });
    return {
      status: response.status(),
      body: await ApiClient.parse<TBody>(response, method, path),
    };
  }

  /** The API answers with `Content-Type: text/html`, so parse the text explicitly. */
  private static async parse<TBody>(
    response: APIResponse,
    method: Method,
    path: string,
  ): Promise<TBody> {
    const text = await response.text();
    try {
      return JSON.parse(text) as TBody;
    } catch {
      throw new Error(
        `${method} ${path} returned non-JSON (HTTP ${response.status()}): ${text.slice(0, 200)}`,
      );
    }
  }
}
