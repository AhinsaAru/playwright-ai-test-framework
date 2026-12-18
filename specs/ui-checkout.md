# UI test plan: Checkout (TC14, TC15, TC16, TC23, TC24)

| | |
| --- | --- |
| Application | https://automationexercise.com (`baseURL` in `playwright.config.ts`) |
| Source of steps | Official cases on https://automationexercise.com/test_cases |
| Seed test | `tests/seed.spec.ts` |
| Live-site check | 2026-12-18, Microsoft Edge (Chromium), 1280×720, ad hosts blocked |
| Scope | TC14, TC15, TC16, TC23, TC24 |

## Conventions for every case

- **Starting state:** a fresh browser context: logged out, empty cart. Cases are independent.
- **Ads:** the `adBlock` fixture (from `@fixtures`) must be active.
- **User fixtures:**
  - `newUser`: TC14, TC15, TC23, TC24 register through the UI with this data. Teardown deletes the account
    through the API if the UI delete step did not run.
  - `testUser`: TC16 logs in with this pre-registered account.
- **Payment card:** `buildPaymentCard(name)` from `utils/data/userFactory.ts`. The site accepts any values:
  no card check is made and no money is involved.
- **These are long flows** (6 to 9 page loads). Allow extra time on slow browsers (`test.slow()`).
- **Products used:** Blue Top (Rs. 500) and Men Tshirt (Rs. 400), added from the home page's "Features Items".
  Their order total is **Rs. 900**.

### Shared sub-flows (referred to by name below)

**Register through the UI** (with `newUser`):
on `/login`, enter the name and email under "New User Signup!" and click "Signup". On `/signup`, fill title, password,
date of birth, first and last name, company, address, address 2, country, state, city, zipcode and mobile number. Click "Create Account".
→ URL is `/account_created` and "Account Created!" is visible.

**Address block format on `/checkout`**, as seen on the site. The delivery block (`#address_delivery`) and billing block
(`#address_invoice`) list one line each:
1. "Your delivery address" / "Your billing address" (block heading)
2. `<Title>. <First name> <Last name>`, e.g. "Mrs. Jane Doe"
3. Company
4. Address
5. Address 2
6. `<City> <State> <Zipcode>`, e.g. "Toronto Ontario 12345"
7. Country
8. Mobile number

**Pay:** on `/payment`, fill "Name on Card", "Card Number", "CVC" (placeholder "ex. 311"), "Expiration" month (MM)
and year (YYYY). Click "Pay and Confirm Order" (`pay-button`).
→ The message "Your order has been placed successfully!" flashes briefly. Then the URL becomes `/payment_done/<total>`
(e.g. `/payment_done/900`), showing "Order Placed!" (`data-qa="order-placed"`), "Congratulations! Your order has been confirmed!",
a "Download Invoice" button and a "Continue" button.

---

## TC14: Place Order: Register while Checkout

**Preconditions:** fixture `newUser` (not registered). Logged out, empty cart.

**Test data:** `newUser`. Products Blue Top and Men Tshirt. A comment such as "Please deliver between 9am and 5pm.". A payment card.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Add Blue Top and Men Tshirt to the cart ("Add to cart" → "Continue Shopping"). | The "Added!" modal appears for each. |
| 3 | Click "Cart". | URL is `/view_cart`. The breadcrumb shows "Shopping Cart". Both products are listed. |
| 4 | Click "Proceed To Checkout". | A "Checkout" modal (`#checkoutModal`) appears with the text "Register / Login account to proceed on checkout.", a "Register / Login" link and a "Continue On Cart" button. The URL is unchanged. |
| 5 | Click "Register / Login" in the modal. | URL is `/login`. |
| 6 | Register through the UI with `newUser`. | "Account Created!" is visible. |
| 7 | Click "Continue". | URL is `/`. "Logged in as <newUser.name>" is visible. |
| 8 | Click "Cart". | Both products from step 2 are **still in the cart**. |
| 9 | Click "Proceed To Checkout". | URL is `/checkout`. No modal appears. The headings "Address Details" and "Review Your Order" are visible. |
| 10 | Check the address details and the order. | The delivery and billing blocks show `newUser`'s details in the shared format. The order lists Blue Top (Rs. 500 × 1) and Men Tshirt (Rs. 400 × 1), and "Total Amount" Rs. 900. |
| 11 | Enter the comment in the text area under "If you would like to add a comment about your order…". Click "Place Order". | URL is `/payment`. The heading "Payment" is visible. |
| 12 | Pay with the card details. | "Your order has been placed successfully!" flashes. Then the URL is `/payment_done/900` and "Order Placed!" is visible. |
| 13 | Click "Delete Account". | URL is `/delete_account`. "Account Deleted!" is visible. |
| 14 | Click "Continue". | URL is `/`. Logged out. |

**Success criteria:** the cart survives registration, the order is placed, and the account is deleted.
**Failure conditions:** the cart is lost after signup, an address mismatches, the order fails, or the delete fails.
**Cleanup:** step 13 deletes the account. `newUser` teardown handles a failure part-way.

**Site differences**
- The success message "Your order has been placed successfully!" (official step 18) only shows for a moment on `/payment`
  while the form submits, and is gone once `/payment_done/<total>` loads. The lasting confirmation is "Order Placed!" plus
  "Congratulations! Your order has been confirmed!". Treat the official text as a weak, timing-dependent check
  (catch it with an auto-waiting assertion straight after the click), and use "Order Placed!" as the reliable one.
- Step 4: logged-out checkout opens a modal instead of navigating. The official steps go straight to "Click 'Register / Login'".
- The total amount appears in the confirmation URL (`/payment_done/900`).
- All five card fields are HTML-`required`. Paying with empty fields is blocked by browser validation, and the URL stays `/payment`.

---

## TC15: Place Order: Register before Checkout

**Preconditions:** fixture `newUser` (not registered). Logged out, empty cart.

**Test data:** as in TC14.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Click "Signup / Login". | URL is `/login`. "New User Signup!" is visible. |
| 3 | Register through the UI with `newUser`. | "Account Created!" is visible. |
| 4 | Click "Continue". | URL is `/`. "Logged in as <newUser.name>" is visible. |
| 5 | Add Blue Top and Men Tshirt to the cart. | The "Added!" modal appears for each. |
| 6 | Click "Cart". | URL is `/view_cart`. Both products are listed. |
| 7 | Click "Proceed To Checkout". | URL is `/checkout` directly (no modal, because the user is logged in). "Address Details" and "Review Your Order" are visible. |
| 8 | Check the address details and the order. | The addresses match `newUser`. The order lists both products, with Total Amount Rs. 900. |
| 9 | Enter a comment and click "Place Order". | URL is `/payment`. |
| 10 | Pay with the card details. | The success message flashes. The URL is `/payment_done/900` and "Order Placed!" is visible. |
| 11 | Click "Delete Account", then "Continue". | "Account Deleted!" is visible. Then URL is `/` and the user is logged out. |

**Success criteria and failure conditions:** as in TC14, apart from the cart-survives-signup check.
**Cleanup:** as in TC14.

**Site differences:** as in TC14 (the temporary success message, "Order Placed!" as the lasting confirmation, the total in the URL).

---

## TC16: Place Order: Login before Checkout

**Preconditions:** fixture `testUser` (registered through the API). Logged out, empty cart.

**Test data:** `testUser` (email, password, and the address fields used for the address check). Products and card as in TC14.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Click "Signup / Login". | URL is `/login`. "Login to your account" is visible. |
| 3 | Enter `testUser.email` and `testUser.password`, and click "Login". | URL is `/`. "Logged in as <testUser.name>" is visible. |
| 4 | Add Blue Top and Men Tshirt to the cart. | The "Added!" modal appears for each. |
| 5 | Click "Cart". | URL is `/view_cart`. Both products are listed. |
| 6 | Click "Proceed To Checkout". | URL is `/checkout` (no modal). "Address Details" and "Review Your Order" are visible. |
| 7 | Check the address details and the order. | The addresses show `testUser`'s API-registered details in the shared format. Total Amount is Rs. 900. |
| 8 | Enter a comment and click "Place Order". | URL is `/payment`. |
| 9 | Pay with the card details. | The success message flashes. The URL is `/payment_done/900` and "Order Placed!" is visible. |
| 10 | Click "Delete Account", then "Continue". | "Account Deleted!" is visible. Then logged out on `/`. |

**Success criteria and failure conditions:** as in TC14.
**Cleanup:** step 10 deletes the account. `testUser` teardown accepts the resulting 404.

**Site differences:** as in TC14. An API-created account (`testUser`) shows its address on `/checkout` in the same format as a UI-registered one.

---

## TC23: Verify address details in checkout page

**Preconditions:** fixture `newUser` (not registered). Logged out, empty cart.

**Test data:** `newUser`, used to build the expected address lines. One or more products (e.g. Blue Top).

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Click "Signup / Login". | URL is `/login`. |
| 3 | Register through the UI with `newUser`. | "Account Created!" is visible. |
| 4 | Click "Continue". | "Logged in as <newUser.name>" is visible. |
| 5 | Add a product to the cart. | The "Added!" modal appears. |
| 6 | Click "Cart". | URL is `/view_cart`. The product is listed. |
| 7 | Click "Proceed To Checkout". | URL is `/checkout`. |
| 8 | Check the delivery address (`#address_delivery`). | The lines are, in order: "Your delivery address"; "<title>. <firstName> <lastName>"; company; address1; address2; "<city> <state> <zipcode>"; country; mobile number. All values equal what was entered at registration. |
| 9 | Check the billing address (`#address_invoice`). | The same lines as step 8, under the heading "Your billing address". |
| 10 | Click "Delete Account", then "Continue". | "Account Deleted!" is visible. Then logged out on `/`. |

**Success criteria:** both address blocks match the registration data line for line.
**Failure conditions:** any line is missing, in a different order, or different from the registration data.
**Cleanup:** as in TC14.

**Site differences**
- The checkout page has no editable address and no separate billing address. Both blocks always show the
  registration address, so "billing = registration" is always true on this site.
- The account's "Name" (display name from the signup step) does **not** appear in the address. The name line is built
  from title + first name + last name.
- City, state and zipcode share one line, separated by spaces, with no commas.

---

## TC24: Download Invoice after purchase order

**Preconditions:** fixture `newUser` (not registered). Logged out, empty cart. Downloads must be accepted
(Playwright accepts them by default).

**Test data:** as in TC14. Expected order total: Rs. 900.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1–12 | Same as TC14 steps 1–12: add products as a guest, start checkout, register via the modal, check out and pay. | URL is `/payment_done/900`. "Order Placed!" is visible. |
| 13 | Click "Download Invoice". | A download starts. The suggested file name is **`invoice.txt`**. The page stays on `/payment_done/900`. |
| 14 | Check the downloaded file. | The file exists and is not empty. Its content is exactly: `Hi <firstName> <lastName>, Your total purchase amount is 900. Thank you` |
| 15 | Click "Continue" (`continue-button`). | URL is `/`. Still logged in. The cart is now empty. |
| 16 | Click "Delete Account". | URL is `/delete_account`. "Account Deleted!" is visible. |
| 17 | Click "Continue". | URL is `/`. Logged out. |

**Success criteria:** the invoice downloads with the right name, total and buyer name.
**Failure conditions:** no download event, an empty file, or the wrong amount or name.
**Cleanup:** as in TC14.

**Site differences**
- The official step only says "verify invoice is downloaded successfully". On the live site the invoice is a plain-text file
  (`invoice.txt`, from `/download_invoice/<id>`), not a PDF. Its content can be checked exactly, as in step 14.
- The invoice greets the buyer by **first and last name** (from the address section), not by the signup display name.
- The amount in the invoice has no "Rs." prefix (`900`).
- After a completed order, the cart is empty.
