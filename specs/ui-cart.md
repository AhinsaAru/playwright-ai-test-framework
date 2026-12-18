# UI test plan: Cart (TC11, TC12, TC13, TC17, TC20, TC22)

| | |
| --- | --- |
| Application | https://automationexercise.com (`baseURL` in `playwright.config.ts`) |
| Source of steps | Official cases on https://automationexercise.com/test_cases |
| Seed test | `tests/seed.spec.ts` |
| Live-site check | 2026-12-18, Microsoft Edge (Chromium), 1280×720, ad hosts blocked |
| Scope | TC11, TC12, TC13, TC17, TC20, TC22 |

## Conventions for every case

- **Starting state:** a fresh browser context: logged out, **empty cart**. A guest cart lives in the browser
  session, so a new context always starts empty. Cases are independent.
- **Ads:** the `adBlock` fixture (from `@fixtures`) must be active.
- **User fixtures:** only TC20 needs one (`testUser`). The others run logged out.
- **"Added!" modal:** every "Add to cart" click opens a modal (`#cartModal`) with the heading "Added!",
  the text "Your product has been added to cart.", a "View Cart" link and a "Continue Shopping" button.
  Wait for the modal to close after "Continue Shopping" before the next click.
- **Cart table (`/view_cart`, `#cart_info_table`):** the columns are Item, Description, Price, Quantity, Total and a remove
  (×) column. Description shows the name and "Category > Sub-category". Prices are written as "Rs. N".
- **Empty cart:** shows "Cart is empty! Click here to buy products." (`#empty_cart`).
- **Products used** (catalogue on 2026-12-18): Blue Top Rs. 500 (id 1), Men Tshirt Rs. 400 (id 2),
  Sleeveless Dress Rs. 1000 (id 3).

---

## TC11: Verify Subscription in Cart page

**Preconditions:** none. Logged out.

**Test data:** a unique email, e.g. `uniqueEmail('sub')`.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Click "Cart" in the header. | URL is `/view_cart`. The breadcrumb shows "Home / Shopping Cart". The cart is empty ("Cart is empty!…"). |
| 3 | Scroll down to the footer. | The footer is in view. |
| 4 | Check the footer. | The heading "Subscription" is visible, with an email input (placeholder "Your email address") and an arrow button. |
| 5 | Enter the email and click the arrow button (`#subscribe`). | The URL does not change (no page reload). The message "You have been successfully subscribed!" is visible. |

**Success criteria:** the success message appears on the cart page.
**Failure conditions:** no message, a page reload, or an error.

**Site differences**
- The success message is **temporary**: it appears straight away and hides after about 1.5 seconds.
  Assert it right after the click with an auto-waiting check. A fixed wait before the check will miss it.
- The email input is `type="email"` and `required`. An empty or invalid email is blocked by browser validation, and no message appears.

---

## TC12: Add Products in Cart

**Preconditions:** none. Logged out, empty cart.

**Test data:** the first two products on `/products`: Blue Top (Rs. 500) and Men Tshirt (Rs. 400).

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Click "Products". | URL is `/products`. "All Products" is visible. |
| 3 | Hover over the first product. | An overlay slides over the card, showing the price, the name and "Add to cart". |
| 4 | Click "Add to cart" in the overlay. | The "Added!" modal appears. |
| 5 | Click "Continue Shopping". | The modal closes. The URL stays `/products`. |
| 6 | Hover over the second product and click "Add to cart". | The "Added!" modal appears. |
| 7 | Click "View Cart". | URL is `/view_cart`. |
| 8 | Check the cart rows. | Exactly 2 rows: "Blue Top" and "Men Tshirt". |
| 9 | Check the price, quantity and total of each row. | Blue Top: Price Rs. 500, Quantity 1, Total Rs. 500. Men Tshirt: Price Rs. 400, Quantity 1, Total Rs. 400. For each row, Total = Price × Quantity. |

**Success criteria:** both products are in the cart with the right price, quantity and total.
**Failure conditions:** a product is missing or duplicated, or the totals are wrong.

**Site differences**
- The card's own "Add to cart" button (below the image) is visible and clickable **without** hovering. The hover overlay
  holds a second "Add to cart" link for the same product. Both add the product. The official steps use hover, so the plan does too.
- The cart page has no grand total. The official "total price" means the per-row Total column.
- The Quantity cell is a disabled button showing the number. It cannot be edited in the cart.

---

## TC13: Verify Product quantity in Cart

**Preconditions:** none. Logged out, empty cart.

**Test data:** any product on the home page, e.g. Blue Top (`/product_details/1`, Rs. 500). Quantity `4`.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads: "Features Items" visible. |
| 2 | Click "View Product" on a product in "Features Items". | URL is `/product_details/<id>`. The product information block is visible. |
| 3 | Check the detail page. | Name, category, price, availability, condition and brand are visible. The quantity input (`#quantity`, number, min 1) shows 1. |
| 4 | Set the quantity to `4`. | The input shows 4. |
| 5 | Click "Add to cart". | The "Added!" modal appears. |
| 6 | Click "View Cart". | URL is `/view_cart`. |
| 7 | Check the cart row. | 1 row for the chosen product. Quantity is **4**. Total = Price × 4 (Rs. 2000 for Blue Top). |

**Success criteria:** the cart quantity equals the quantity entered on the detail page.
**Failure conditions:** the quantity is 1 or any value other than 4.

**Site differences:** none found.
- Note: adding the same product again **adds to** the existing row's quantity (two adds of Blue Top give one row with Quantity 2). Do not reuse a cart between cases.

---

## TC17: Remove Products From Cart

**Preconditions:** none. Logged out, empty cart.

**Test data:** Blue Top and Men Tshirt (added from `/products`).

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Add Blue Top and Men Tshirt to the cart (via "Add to cart" → "Continue Shopping"). | The "Added!" modal appears for each. |
| 3 | Click "Cart" in the header. | URL is `/view_cart`. Both products are listed. |
| 4 | Click the "×" button (`.cart_quantity_delete`) on the Blue Top row. | The Blue Top row is removed **without a page reload** (the URL stays `/view_cart`). Men Tshirt remains. |
| 5 | (Optional extension) Click "×" on the last row. | The table has no rows, and "Cart is empty! Click here to buy products." is visible. |

**Success criteria:** the chosen product disappears and the others stay.
**Failure conditions:** the row remains, the wrong row is removed, or the page errors.

**Site differences**
- The "×" is an icon-only link with no accessible name (`<a class="cart_quantity_delete" data-product-id="N">`).
  Target it within the product's row.
- The official step 4 is just "Add products to cart" without naming any. This plan uses two products so it can show
  that only the clicked one is removed.

---

## TC20: Search Products and Verify Cart After Login

**Preconditions**
- Fixture: `testUser` (registered through the API).
- Logged out, empty cart.

**Test data**
- Search term `jeans`. Results: Soft Stretch Jeans (Rs. 799), Regular Fit Straight Jeans (Rs. 1200), Grunt Blue Slim Fit Jeans (Rs. 1400).
- `testUser.email`, `testUser.password`.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Click "Products". | URL is `/products`. "All Products" is visible. |
| 3 | Search for `jeans`. | URL is `/products?search=jeans`. "Searched Products" is visible. |
| 4 | Check the results. | 3 products, all with "Jeans" in the name. |
| 5 | Add every result to the cart ("Add to cart" → "Continue Shopping" for each). | The "Added!" modal appears each time. The URL stays on the search results. |
| 6 | Click "Cart". | URL is `/view_cart`. The 3 jeans products are listed, Quantity 1 each. |
| 7 | Click "Signup / Login" and log in with `testUser`. | URL is `/`. "Logged in as <testUser.name>" is visible. |
| 8 | Click "Cart". | URL is `/view_cart`. |
| 9 | Check the cart rows. | The same 3 jeans products are still listed with the same prices and quantities. |

**Success criteria:** the guest cart survives login.
**Failure conditions:** the cart is empty or different after login.
**Cleanup:** `testUser` teardown deletes the account (its server-side cart goes with it).

**Site differences**
- After login the guest cart is **merged into the account** and stored on the server. The same items appear if that
  account logs in from another fresh browser. **Logging out empties the cart** in that browser. These are behaviours to
  know about, not mismatches with the official steps.
- Every product card must be added. The search results need waiting for the URL change before counting cards, or the
  count can be taken from the previous page (34 products).

---

## TC22: Add to cart from Recommended items

**Preconditions:** none. Logged out, empty cart.

**Test data:** the first product in the visible slide of "Recommended Items" (seen: "Stylish Dress", Rs. 1500).
The carousel holds 6 products in 2 slides of 3, so the visible product can change as the carousel rotates.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Scroll to the bottom of the page. | The "Recommended Items" section is in view. |
| 3 | Check the section. | The heading "Recommended Items" is visible (DOM text "recommended items", shown in upper case). Product cards are visible in the active slide. |
| 4 | Note the name of a product in the **active** slide and click its "Add to cart". | The "Added!" modal appears. |
| 5 | Click "View Cart". | URL is `/view_cart`. |
| 6 | Check the cart. | Exactly one row, with the product noted in step 4 and Quantity 1. |

**Success criteria:** the recommended product ends up in the cart.
**Failure conditions:** the wrong product is added, or the cart is empty.

**Site differences**
- The recommended items are an auto-rotating carousel. Products in the hidden slide are in the DOM but cannot be clicked.
  Choose the product from the active (visible) slide and read its name when adding it, not beforehand from a fixed list.
- The heading's DOM text is all lower case ("recommended items"), unlike the other headings. Match it case-insensitively.
