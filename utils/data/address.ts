import type { User } from '@utils/types';

/**
 * The lines the site shows in a /checkout address block (#address_delivery or #address_invoice),
 * in order. The account's display name is not used; the name line is title + first + last name.
 */
export function expectedAddressLines(user: User, block: 'delivery' | 'billing'): string[] {
  return [
    `Your ${block} address`,
    `${user.title}. ${user.firstName} ${user.lastName}`,
    user.company,
    user.address1,
    user.address2,
    `${user.city} ${user.state} ${user.zipcode}`,
    user.country,
    user.mobileNumber,
  ];
}
