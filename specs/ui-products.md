# UI test plan: Products (TC08, TC09, TC18, TC19, TC21)

| | |
| --- | --- |
| Application | https://automationexercise.com (`baseURL` in `playwright.config.ts`) |
| Source of steps | Official cases on https://automationexercise.com/test_cases |
| Seed test | `tests/seed.spec.ts` |
| Live-site check | 2026-12-18, Microsoft Edge (Chromium), 1280×720, ad hosts blocked |
| Scope | TC08, TC09, TC18, TC19, TC21 |

## Conventions for every case

- **Starting state:** a fresh browser context: logged out, empty cart. Cases are independent.
- **Ads:** the `adBlock` fixture (from `@fixtures`) must be active. Ads otherwise cover product cards.
- **No user fixture** is needed in this file. Every case works logged out.
- **Headings:** listing titles are stored in title case and displayed in upper case through CSS.
  For example, the DOM text "All Products" displays as ALL PRODUCTS.
- **Catalogue data seen on 2026-12-18** (the site's own data; it could change):
  - 34 products on `/products`. The first three are "Blue Top" (`/product_details/1`), "Men Tshirt" and "Sleeveless Dress".
  - Categories: Women (Dress, Tops, Saree), Men (Tshirts, Jeans), Kids (Dress, Tops & Shirts).
  - Brands with sidebar counts: Polo (6), H&M (5), Madame (5), Mast & Harbour (3), Babyhug (4),
    Allen Solly Junior (3), Kookie Kids (3), Biba (5).

---

## TC08: Verify All Products and product detail page

**Preconditions:** none. Logged out.

**Test data:** the first product in the listing ("Blue Top", id 1, at the time of checking).

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads: "Features Items" heading visible. |
| 2 | Click "Products" in the header. | URL is `/products`. The page title is "Automation Exercise - All Products". The heading "All Products" is visible. |
| 3 | Check the product list. | The list is not empty (34 cards at the time of checking). Each card shows a price ("Rs. N"), a name, "Add to cart" and "View Product". |
| 4 | Click "View Product" on the first card. | URL is `/product_details/1`. The product information block is visible. |
| 5 | Check the product details. | All of these are visible: the product name ("Blue Top"), "Category: Women > Tops", the price ("Rs. 500"), "Availability: In Stock", "Condition: New" and "Brand: Polo". The quantity input defaults to 1, and "Add to cart" is shown. |

**Success criteria:** the listing loads, and the detail page shows all six required fields.
**Failure conditions:** an empty listing, or any detail field missing.

**Site differences**
- Official step 9 has a typo: "detail detail is visible". It means the product details.
- Prefer checking that each label is present and the name matches the clicked card over hard-coding the values. The values come from catalogue data that could change.

---

## TC09: Search Product

**Preconditions:** none. Logged out.

**Test data**
- Recommended search term: `jeans`. It returns exactly 3 products, and every name contains the term:
  "Soft Stretch Jeans", "Regular Fit Straight Jeans", "Grunt Blue Slim Fit Jeans".
- Optional negative term: `zzzz`. It returns 0 results.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Click "Products". | URL is `/products`. "All Products" is visible. |
| 3 | Type `jeans` into "Search Product" and click the search (magnifier) button (`#submit_search`). | URL is `/products?search=jeans`. |
| 4 | Check the heading. | "Searched Products" is visible. "All Products" is not. |
| 5 | Check the results. | Exactly the matching products are listed (3 for `jeans`), and every product name contains "jeans" (case-insensitive). |

**Success criteria:** the heading changes, and only related products are listed.
**Failure conditions:** "All Products" is still shown, or unrelated products appear.

**Negative/edge notes (optional)**
- `zzzz` shows "Searched Products" with **no** product cards and no "no results" message.
- The search input is not `required`, and an empty search is allowed.

**Site differences**
- "Related to search" does not always mean the name contains the term. Searching `top` returns 14 products,
  including "Little Girls Mr. Panda Shirt" and "Colour Blocked Shirt – Sky Blue". Those match by category
  (Tops & Shirts), not by name. A name-contains assertion is only safe for terms like `jeans`. For broader
  terms, compare with the API search (`POST /api/searchProduct`) instead.
- The search runs as a full page load with a `?search=` query string. It is not an in-page filter.

---

## TC18: View Category Products

**Preconditions:** none. Logged out.

**Test data:** Women > Dress (`/category_products/1`). Men > Tshirts (`/category_products/3`).

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Check the left sidebar. | The "Category" heading is visible, with the panels "Women", "Men" and "Kids". |
| 3 | Click "Women". | The Women panel expands, showing "Dress", "Tops" and "Saree". |
| 4 | Click "Dress" under Women. | URL is `/category_products/1`. The page title is "Automation Exercise - Dress Products". The heading is "Women - Dress Products" (displayed as WOMEN - DRESS PRODUCTS). Products are listed (3 at the time of checking). |
| 5 | In the left sidebar, click "Men". | The Men panel expands, showing "Tshirts" and "Jeans". The Women panel collapses. |
| 6 | Click "Tshirts" under Men. | URL is `/category_products/3`. The heading is "Men - Tshirts Products". Products are listed (6 at the time of checking). |

**Success criteria:** each sub-category link opens its own listing, with the matching "<Category> - <Sub> Products" heading.
**Failure conditions:** the wrong heading, an empty listing, or the panel does not expand.

**Site differences**
- **Contradiction in the official steps:** step 5 says to click "Dress", but step 6 expects "WOMEN - TOPS PRODUCTS".
  On the live site, Dress shows "Women - Dress Products", and only **Tops** (`/category_products/2`) shows
  "Women - Tops Products". This plan uses Dress with its real heading. To match the official expected text, click "Tops" instead.
- Official step 3 checks the categories without first checking that the home page loaded. Step 1 here adds that check anyway.
- The panel toggles are links whose text is just "Women" / "Men" / "Kids". Matching "Men" without an exact match also
  matches "Women". Target the Men toggle exactly (exact name, or its `href="#Men"`).
- The sub-category menus animate open. Wait for the sub-category link to be visible before clicking it.

---

## TC19: View & Cart Brand Products

**Preconditions:** none. Logged out.

**Test data:** brand Polo (`/brand_products/Polo`, 6 products), then brand Madame (`/brand_products/Madame`, 5 products).

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Click "Products". | URL is `/products`. "All Products" is visible. |
| 3 | Check the left sidebar. | The "Brands" heading is visible, with 8 brand links, each with a product count, e.g. "(6) Polo". |
| 4 | Click "Polo". | URL is `/brand_products/Polo`. The heading is "Brand - Polo Products". The product count matches the sidebar count (6). |
| 5 | In the left sidebar (still shown), click "Madame". | URL is `/brand_products/Madame`. The heading is "Brand - Madame Products". The product count matches the sidebar count (5). |

**Success criteria:** each brand page shows its own heading and a product count equal to the sidebar count.
**Failure conditions:** the wrong heading, or a count mismatch.

**Site differences**
- The title says "View & Cart Brand Products", but no official step adds a brand product to the cart. This plan
  follows the official steps. Adding a brand product to the cart could be an optional extension.
- The brand link text includes the count, e.g. "(6)Polo". Match the link with a regex or `hasText`, not an exact name.

---

## TC21: Add review on product

**Preconditions:** none. Logged out. A review does not require login.

**Test data:** reviewer name, email and review text, e.g. from `buildContactMessage()` (name, email, message)
in `utils/data/userFactory.ts`. Use a unique `@example.com` email.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Click "Products". | URL is `/products`. "All Products" is visible. |
| 3 | Click "View Product" on the first product. | URL is `/product_details/1`. |
| 4 | Check the review section. | The "Write Your Review" tab is visible and active. It holds the fields "Your Name", "Email Address" and "Add Review Here!", and a "Submit" button. |
| 5 | Fill name, email and review. | Values are accepted. |
| 6 | Click "Submit" (`#button-review`). | The message "Thank you for your review." appears straight away. The page does not navigate. About 2 seconds later the message hides and the fields are cleared. |

**Success criteria:** the success message appears after submitting.
**Failure conditions:** no message appears, or the page navigates or reloads with an error.

**Negative/edge notes (optional)**
- All three review fields are HTML-`required`. Submitting with an empty field is blocked by browser validation, and no message appears.

**Site differences**
- The success message is **temporary**: it is visible straight after submitting and hidden again after 2 seconds (`setTimeout(..., 2000)` in the page script), when the fields are also cleared.
  Assert it right after the click with an auto-waiting visibility check. Never add a fixed wait first.
- The submit handler is an inline script at the end of `<body>`. Submitting before DOMContentLoaded posts the form natively and reloads the page with `?review=...`.
- The submitted review is not shown anywhere on the page afterwards. Only the message confirms it.
