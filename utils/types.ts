/** Country options offered by the site's signup "Country" dropdown (verified on /signup). */
export const COUNTRIES = [
  'India',
  'United States',
  'Canada',
  'Australia',
  'Israel',
  'New Zealand',
  'Singapore',
] as const;

export type Country = (typeof COUNTRIES)[number];

/** Values of the signup "Title" radio buttons (`value="Mr"` / `value="Mrs"`). */
export type Title = 'Mr' | 'Mrs';

/** A site user, with every field the signup form and the createAccount API accept. */
export interface User {
  name: string;
  email: string;
  password: string;
  title: Title;
  /** Day of month without leading zero, e.g. "7" (matches the "days" dropdown values). */
  birthDay: string;
  /** Month number without leading zero, e.g. "5" (matches the "months" dropdown values). */
  birthMonth: string;
  /** Four-digit year, e.g. "1990". */
  birthYear: string;
  firstName: string;
  lastName: string;
  company: string;
  address1: string;
  address2: string;
  country: Country;
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
}

export interface PaymentCard {
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
}

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface Product {
  id: number;
  name: string;
  price: string;
  brand: string;
  category: {
    usertype: { usertype: string };
    category: string;
  };
}

export interface Brand {
  id: number;
  brand: string;
}

/** User as returned by GET /api/getUserDetailByEmail (note: no password or mobile number). */
export interface UserDetail {
  id: number;
  name: string;
  email: string;
  title: string;
  birth_day: string;
  birth_month: string;
  birth_year: string;
  first_name: string;
  last_name: string;
  company: string;
  address1: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
}

/**
 * Every API body carries the real result in `responseCode`; the HTTP status is often 200
 * even for errors (e.g. POST /api/productsList returns HTTP 200 with responseCode 405).
 */
export interface ApiBody {
  responseCode: number;
  message?: string;
}

export interface ProductsListBody extends ApiBody {
  products?: Product[];
}

export interface BrandsListBody extends ApiBody {
  brands?: Brand[];
}

export interface UserDetailBody extends ApiBody {
  user?: UserDetail;
}

/** HTTP status plus parsed JSON body of an API call. */
export interface ApiResponse<TBody extends ApiBody = ApiBody> {
  status: number;
  body: TBody;
}
