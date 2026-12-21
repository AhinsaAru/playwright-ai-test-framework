# AI mistakes and fixes

Record every mistake made by the Playwright planner, generator, or healer and
the corresponding correction. Do not add entries for mistakes that were
not observed.

Claude Code did the first review and the fixes, as recorded in each section. The
repository owner then personally checked the tests.

## Summary

The tables below list **51 entries** across the UI batches (5A–5E), the API review (Phase 6), the stability work
(Phase 7) and the Jenkins runs (Phase 9). Counts are table rows. A row that covers several tests (for example "TC11, TC12, TC13, …") counts once.

| Agent | Entries |
| --- | --- |
| generator (playwright-test MCP) | 20 |
| generator (Claude Code) | 10 |
| generator (source not recorded) | 6 |
| api-test-engineer | 6 |
| healer (Claude Code), including the batch 5C rewrite of TC20 | 5 |
| page object, pre-existing (`ProductsPage`, `BasePage`) | 2 |
| planner | 1 |
| reviewer (Claude Code) | 1 |

| Category | Entries |
| --- | --- |
| assertion | 21 |
| flaky | 10 |
| logic | 8 |
| structure (imports, page objects, test title format; not in the original category list) | 7 |
| hallucinated step | 4 |
| locator | 1 |
| wait | 0 |

| Section | Entries |
| --- | --- |
| Batch 5A: Authentication | 6 |
| Batch 5B: Products | 10 |
| Batch 5C: Cart | 8 |
| Batch 5D: Checkout | 8 |
| Batch 5E: Misc | 8 |
| Phase 6: API | 6 |
| Phase 7: Stability | 4 |
| Phase 9: Jenkins | 1 |

**Lessons learned**

- **Generated tests check too little.** The most common mistake (21 of 51) was a draft that ran the steps but left
  out results the plan asked for, or checked them so loosely that a broken page would still pass. Every draft was
  compared with its plan, step by step.
- **Recorded sessions leak into the tests.** Drafts generated from a recording reused its email addresses, an account
  deleted at the end of the recording, cart contents it had added, and direct URLs that skip the steps under test.
  Unique Faker data, the user fixtures and starting each flow from the UI fixed these.
- **Wait for the site's scripts before using them.** The site attaches its handlers in scripts at the end of
  `<body>`. Clicking before they ran caused most of the real flakiness (TC09, TC17, TC21 and others). One
  `waitForScripts()` in the page objects fixed it there; the category menu was missed until TC18 failed in Jenkins.
- **The healer can make things worse.** Its fixes need the same review as generated code: one healer attempt
  deadlocked the order flow, and two healer entries fixed Claude's own earlier code.
- **Classify every failure before changing a test.** Most failures in Phases 7–9 came from the live site (queue-full
  pages, Cloudflare 520, HTTP 5xx, bot protection on CI runners). Reading the trace or page snapshot separated these
  from the four real test bugs found by Phase 7, without adding retries, longer waits or weaker assertions.

## Log format

`Test ID · Agent (planner/generator/healer) · What the AI did wrong · Fix applied · Category (locator / wait / assertion / logic / flaky / hallucinated step)`

## Entries

### Batch 5B: Products (TC08, TC09, TC18, TC19, TC21)

Drafted, reviewed and healed with Claude Code acting in the generator and healer roles (not the
Copilot `playwright-test-generator`), with locators checked through the `playwright-test` MCP server.

| Test ID | Agent | What the AI did wrong | Fix applied | Category |
| --- | --- | --- | --- | --- |
| TC08, TC09, TC18, TC19, TC21 | generator (Claude Code) | Wrapped each test in `test.describe('TCNN: …')` with a free-text test title instead of the required "TCNN Title" format. | Renamed to a single `test('TC08 Verify All Products and product detail page')` etc. | structure |
| TC08 | generator (Claude Code) | Checked price, name, "Add to cart" and "View Product" on the first card only; the plan requires every card. | Asserts the price format and a non-empty name on every card, and that "Add to cart" and "View Product" counts equal the card count. | assertion |
| TC08 | generator (Claude Code) | Built card locators (`.productinfo`, `getByText`) inside the test. | Moved to `ProductsPage` as `productPrices`, `productAddToCartButtons` and `productViewLinks`. | structure |
| TC09 | generator (Claude Code) | Only checked that result names contain "jeans"; the plan's "exactly the matching products" was not verified. | Compares the listed names with `POST /api/searchProduct` results through the `apiClient` fixture, then also checks the name match. | assertion |
| TC18 | generator (Claude Code) | Checked only the Dress and Tshirts links; skipped Tops, Saree, Jeans and the Women panel collapsing when Men opens. | Asserts all sub-category links of each opened panel and that Women > Dress is hidden after opening Men. | assertion |
| TC19 | generator (Claude Code) | Skipped the plan's check of 8 brand links, each with a product count. | Asserts 8 brand links whose text starts with "(N)". | assertion |
| TC19 | generator (Claude Code) | The added count pattern `/^\(\d+\)/` assumed no leading text, but link text is " (6)Polo"; failed on all three browsers. | Pattern `/^\s*\(\d+\)\s*\S/`. | assertion |
| TC21 | generator (Claude Code) | Skipped the plan's checks that the review tab is active, Submit is shown, the page does not navigate, and email/review fields are cleared. | Added `writeYourReviewTabItem` (`toHaveClass(/active/)`), Submit visibility, URL unchanged, and all three fields empty. | assertion |
| TC21 | generator (Claude Code) | Submitted the review as soon as the form was visible. The submit handler is an inline script at the end of `<body>`, so a fast submit posted the form natively and reloaded the page with `?review=…` (2 of 12 runs failed, Chromium and Firefox). | New `BasePage.waitForScripts()` (waits for DOMContentLoaded) called in `ProductDetailPage.submitReview()`; 15/15 passes across three browsers afterwards. | flaky |
| TC21 | planner | The plan said the success message hides "within about 4 seconds" and the fields clear straight away; the page script hides it and clears the fields together after 2 seconds. | Corrected `specs/ui-products.md` from the page source (`setTimeout(…, 2000)`). | logic |

### Batch 5A: Authentication (TC01–TC05)

The specs were generated before this review (commit `94b142f`; the commit does not record which agent
wrote them). Reviewed by Claude Code in the qa-reviewer role; no healing was needed.

| Test ID | Agent | What the AI did wrong | Fix applied | Category |
| --- | --- | --- | --- | --- |
| TC01–TC05 | generator (source not recorded) | Wrapped each test in `test.describe('TCNN: …')` with a free-text title instead of the required "TCNN Title" format. | Renamed to a single `test('TC01 Register User')` etc. | structure |
| TC01 | generator (source not recorded) | Asserted only the headings; skipped most plan results: logo and highlighted Home link, the URL after every step, the Address Information section, pre-filled name, pre-filled and disabled email, both checkboxes checked, the created/deleted message texts, and the Logout / Delete Account / Signup / Login header changes. | Added every listed assertion; added `accountCreatedMessage` and `accountDeletedMessage` to `AccountStatusPage`. | assertion |
| TC02 | generator (source not recorded) | No URL checks (`/login`, `/`, `/delete_account`) and stopped before the plan's final "Continue" step, so the logged-out end state was never verified. | Added the URL checks and the Continue step with logged-out assertions. | assertion |
| TC03 | generator (source not recorded) | Did not check that the URL stays `/login` or that "Signup / Login" is still shown, and only checked the error's visibility, not its text. | Added the URL and header checks; the error is asserted with `toHaveText`. | assertion |
| TC04 | generator (source not recorded) | Did not check that "Logout" and "Delete Account" disappear and "Signup / Login" returns after logout; read the URL through `loginSignupPage.page` instead of the `page` fixture. | Added the header assertions; uses `page`. | assertion |
| TC05 | generator (source not recorded) | Did not check the plan's key result that the account form is **not** shown and both forms remain; the error was only checked for visibility. | Asserts the account form is hidden, both form headings are visible, and the exact error text. | assertion |

### Batch 5C: Cart (TC11, TC12, TC13, TC17, TC20, TC22)

Drafted with the Playwright generator tools of the `playwright-test` MCP server (`generator_setup_page`,
`generator_read_log`, `generator_write_test`), driven by Claude Code; reviewed and healed by Claude Code.

| Test ID | Agent | What the AI did wrong | Fix applied | Category |
| --- | --- | --- | --- | --- |
| TC11, TC12, TC13, TC17, TC20, TC22 | generator (playwright-test MCP) | Imported `test` from `@playwright/test` instead of `@fixtures` (so no ad blocking), used raw CSS locators (`#product-1 .cart_price`, `#cartModal .close-modal`, …) in the test body, no page objects, and wrapped each test in `test.describe('Cart')`. | Rewrote on `@fixtures` with `HomePage`, `ProductsPage`, `ProductDetailPage`, `CartPage`, `CartModal` and `Footer`; single "TCNN Title" test. | structure |
| TC11 | generator (playwright-test MCP) | Hard-coded the subscription email (`gen-sub-tc11@example.com`), which collides between parallel runs; skipped the URL, breadcrumb, footer-in-view, input/button and "URL unchanged" checks. | `uniqueEmail('sub')`; added every listed assertion. | logic |
| TC12 | generator (playwright-test MCP) | Asserted rows by hard-coded DOM ids (`#product-1`, `#product-2`); skipped the overlay contents after hover, the modal closing, the `/products` and `/view_cart` URLs, and the exact row count. | Rows matched by product name via `CartPage.row()`; added overlay, modal, URL and `toHaveCount(2)` checks. | assertion |
| TC13 | generator (playwright-test MCP) | Opened `/product_details/1` directly instead of clicking "View Product" from the home page, skipping plan steps 1–3 and all detail-page checks; hard-coded the total "Rs. 2000". | Starts at `/` and uses `viewFeatureProductByIndex(0)`; checks every detail field and the initial quantity; total computed as price × 4. | hallucinated step |
| TC17 | generator (playwright-test MCP) | Started at `/view_cart` and removed rows that a previous recording had put in the cart; in a fresh context the cart is empty and the test cannot pass. | Adds Blue Top and Men Tshirt itself (modal + Continue Shopping each), then removes them. | logic |
| TC20 | generator (playwright-test MCP) | Left out the login and the post-login cart check, which are the point of the case; only counted rows once. | Logs in with the `testUser` fixture and asserts names, prices and quantities before and after login. | assertion |
| TC22 | generator (playwright-test MCP) | Hard-coded "Stylish Dress" as the added product although the carousel rotates; skipped scrolling, the heading, the row count and the quantity. | `HomePage.addFirstActiveRecommendedProductToCart()` pins the product by id and returns its name; added the missing checks. | flaky |
| TC17 | healer (Claude Code) | Existing `CartPage.removeProduct()` clicked "×" before `cart.js` attached its handler (end of `<body>`), so on Chromium nothing happened and the row stayed. The same race applied to add-to-cart and subscribe. | `waitForScripts()` before add-to-cart (`HomePage`, `ProductsPage`, `ProductDetailPage`), remove (`CartPage`) and subscribe (`Footer`); TC12/TC17/TC22 then passed 27/27 repeated runs. | flaky |

**Site-caused failures (not AI mistakes):** later runs failed intermittently because the live site returned
HTTP 503 (`add_to_cart/2`, `delete_cart/2`, `view_cart` — confirmed in traces), Cloudflare 520 pages, or
"This website is under heavy load (queue full)" pages, mostly under parallel load. The tests were not changed
to hide these; they belong to the Phase 7 stability work.

### Batch 5D: Checkout (TC14, TC15, TC16, TC23, TC24)

Drafted with the `playwright-test` MCP generator tools (`generator_setup_page`, `generator_read_log`,
`generator_write_test`), driven by Claude Code, from a recorded session on the live site; the account created in
the recording was deleted at its end. Reviewed and healed by Claude Code.

| Test ID | Agent | What the AI did wrong | Fix applied | Category |
| --- | --- | --- | --- | --- |
| TC14, TC15, TC16, TC23, TC24 | generator (playwright-test MCP) | Imported `test` from `@playwright/test` instead of `@fixtures` (no ad blocking, no user fixtures), raw `[data-qa=…]`/CSS locators in the test body, no page objects, `test.describe('Checkout')` wrapper. | Rewrote on `@fixtures` and the page objects; the plan's shared sub-flows live in `tests/ui/helpers/checkout.ts`. | structure |
| TC14, TC15 | generator (playwright-test MCP) | Hard-coded the recording's registration data and email (`gen.checkout.20261218a@example.com`), so parallel runs collide and a failed run leaves the account behind. | Registration uses the `newUser` fixture (unique data, API cleanup if the UI delete does not run). | logic |
| TC14 | generator (playwright-test MCP) | Opened the cart with `page.goto('/view_cart')` instead of clicking "Cart", checked only the start of the modal text ("Register / Login account to") and only "Mrs. Jane Doe" in the delivery block; skipped the modal's buttons, "Account Created!", the logged-in check, the cart surviving signup, the headings, the billing block, the order rows and total, and the payment/confirmation checks. | Every step goes through the UI and every listed result is asserted; both address blocks are compared line for line with `expectedAddressLines()`. | hallucinated step |
| TC15 | generator (playwright-test MCP) | Filled only part of the account form (no title, birth date, company or address 2) and added only Blue Top, yet expected `/payment_done/900` (Blue Top alone is Rs. 500). | Full registration through `registerThroughUi()`; both products added; total checked on `/checkout` and in the URL. | logic |
| TC16 | generator (playwright-test MCP) | Logged in with the recording's credentials, an account that was deleted at the end of the recording. | Logs in with the `testUser` fixture (created through the API). | logic |
| TC23 | generator (playwright-test MCP) | Opened `/checkout` directly without registering, logging in or adding a product, and checked only two address lines with `toContainText`. | Follows the plan's steps 1–10; checks all 8 lines of both blocks in order. | hallucinated step |
| TC24 | generator (playwright-test MCP) | Started at `/payment_done/900` (only reachable after placing an order in the same session), and never checked the download's file name or content, or the empty cart afterwards. | Runs TC14's steps 1–12 first; asserts `invoice.txt`, the exact invoice text, the URL after download and the empty cart. | hallucinated step |
| TC14, TC15, TC16, TC24 | healer (Claude Code) | Asserted the "Your order has been placed successfully!" flash by waiting for it before clicking Pay. The page script un-hides it on submit but does not stop the submit, so it is on screen for only milliseconds: missed in 5 of 15 runs. A second attempt held the POST with `page.route()`, which deadlocked `click()` (it waits for the started navigation) until the test timeout, and the text still did not show on Firefox. | Removed both. The test checks the message is present (hidden) in the card form, and relies on "Order Placed!" + "Congratulations! Your order has been confirmed!" as the plan's reliable confirmation. **This is weaker than the plan's step and needs a human decision.** | flaky |

**Batch 5D, flash-message decision:** the user accepted the weaker check above for the
"Your order has been placed successfully!" flash on 2026-12-18.

**Site-caused failures (not AI mistakes):** run one at a time per browser (`--workers=1`), Chromium 5/5 and Firefox 5/5
passed. On WebKit, TC16 and TC23 failed because the login page came back as Cloudflare "Error code 520" (screenshot
heading: "Web server is returning an unknown error"); both passed when re-run unchanged. Earlier 3-worker runs also
hit 520 pages, "queue full" pages and missing "Added!" modals (HTTP 503). This is left for Phase 7; no retries or
waits were added.

### Batch 5E: Misc (TC06, TC07, TC10, TC25, TC26)

Drafted with the `playwright-test` MCP generator tools (`generator_setup_page`, `generator_write_test`), driven by
Claude Code, from one recorded session on the live site. Reviewed and healed by Claude Code.

| Test ID | Agent | What the AI did wrong | Fix applied | Category |
| --- | --- | --- | --- | --- |
| TC06, TC07, TC10, TC25, TC26 | generator (playwright-test MCP) | Imported `test` from `@playwright/test` instead of `@fixtures` (no ad blocking), raw CSS/`data-qa` locators in the test body, absolute `https://automationexercise.com/` URLs instead of `baseURL`, `test.describe('Misc')` wrapper. | Rewrote on `@fixtures` and the page objects (`homePage`, `contactUsPage`, `testCasesPage`, `footer`). | structure |
| TC06 | generator (playwright-test MCP) | Hard-coded name and email, and the upload path as an absolute Windows path on this machine (`f:\Projects\…\sample-upload.txt`), which breaks on CI and other machines. | `buildContactMessage()` for the data; `SAMPLE_UPLOAD_FILE` in `utils/data/files.ts` resolves the new `utils/data/files/sample-upload.txt` relative to the repo. | logic |
| TC06 | generator (playwright-test MCP) | Accepted the dialog with `page.once('dialog', …)` without asserting it was a confirm with "Press OK to proceed!"; skipped the URL, the three headings, the filled values and the attached file; clicked "Home" (by `.btn-success`) without checking it reached the home page. | `ContactUsPage.submit()` returns the dialog's type and message, which the test asserts; every result in the plan is asserted, including `/` and "Features Items" after "Home". | assertion |
| TC07 | generator (playwright-test MCP) | Asserted only that "Test Case 1: Register User" is visible; no URL, page title, "Test Cases" heading or count of cases. | Asserts `/test_cases`, the exact title, the heading and 26 "Test Case N:" entries. | assertion |
| TC10 | generator (playwright-test MCP) | Filled the footer email without scrolling to it, used a fixed email, skipped the footer heading/input/button checks and the "URL stays on `/`" check. | Scrolls to the footer and checks it is in the viewport, uses `uniqueEmail('sub')`, asserts the message straight after the click and the unchanged URL. | assertion |
| TC25, TC26 | generator (playwright-test MCP) | Checked the hero heading with `.first()` + `toBeVisible()`. All 3 carousel slides share that heading, so `.first()` can pick a hidden slide, and "visible" passes even when the heading is scrolled out of view. No scroll-position checks; TC25 never checked the arrow was hidden at the top and shown after scrolling; TC26 never checked it hid again. | `HomePage.activeCarouselTitle` (heading in `.item.active`) with `toBeInViewport()`; `expect.poll` on `window.scrollY` (> 0 after scrolling down, 0 after scrolling up, no sleep); arrow hidden/visible checks. TC26 scrolls up with the mouse wheel (`BasePage.scrollToTop`), not the arrow. | assertion |
| TC06 | reviewer (Claude Code) | Existing page object: `ContactUsPage.submit()` clicked Submit before the inline script with `confirm()` could have run; a native submit before that script runs (the race fixed for TC21 in batch 5B) could skip the dialog; not seen in these runs. | `submit()` now waits for `waitForScripts()` first. | flaky |
| TC07 | healer (Claude Code) | Claude's own rewrite asserted `toHaveText(/^Test Case 1:/)`. A regex is matched against the raw text, which starts with whitespace on this page, so it failed. | Exact string `'Test Case 1: Register User'` (string matching normalises whitespace). | locator |

**Site-caused failures (not AI mistakes):** in the first run on all 3 browsers, WebKit TC06 failed because the home page
returned "This website is under heavy load (queue full)" after clicking "Home"; it passed when re-run unchanged, and a
full second run passed 15/15.

### Phase 6: API (API01–API14)

The specs were written by `api-test-engineer` (commit `94b142f`) and reviewed against the Phase 6 checklist by
Claude Code acting as `qa-reviewer`. Before the review, every endpoint was called directly with a throwaway account
(deleted afterwards) to record what the live API really returns; see the table below.

| Test ID | Agent | What the AI did wrong | Fix applied | Category |
| --- | --- | --- | --- | --- |
| API01–API14 | api-test-engineer | Wrapped each file in `test.describe('API01: …')` and gave tests descriptive titles ("GET /api/productsList returns every product") instead of the required "API01 Get All Products List" format. | One top-level test per scenario titled "APInn Title"; extra cases in the same file add a suffix (API01 error check, API05 per term, API10 per case). | structure |
| API11 | api-test-engineer | Cleaned up with its own `try/finally` that ignored the `deleteAccount` result, so a failed delete would leave the account behind silently; checked only `name` and `email` of the created user, and not the HTTP status of the follow-up call. | Uses the `newUser` fixture (teardown deletes the account and fails loudly if the delete is rejected); asserts HTTP 200 and the full `user` object with `expectedUserDetail()`. | logic |
| API12 | api-test-engineer | Proved the deletion only through `verifyLogin`; did not check that `getUserDetailByEmail` stops finding the account, or the HTTP status of the follow-up calls. | Also asserts `getUserDetailByEmail` returns `responseCode` 404 "Account not found with this email, try another email!", and HTTP 200 on both follow-up calls. | assertion |
| API13 | api-test-engineer | Checked the updated name and address fields but not `title`, `birth_day`, `birth_month` or `birth_year`, which `updateAccount` also changes (confirmed against the live API). | Asserts the whole `user` object with `expectedUserDetail(updated)`. | assertion |
| API05 | api-test-engineer | Checked only that results exist and have the product shape, so a search that ignored the term and returned all 34 products would still pass. | Every result must contain the term in its name or category (`matchesSearchTerm`; checked live: all 14/6/3 results for top/tshirt/jean match). | assertion |
| API01, API03, API05 | api-test-engineer | Used `toMatchObject(productShape)`/`toMatchObject(brandShape)`, which ignores extra fields, so the shape check would not catch a changed payload. | `toEqual` with the same shapes (exact keys). | assertion |

#### API behaviour: HTTP 200 with the real code in `responseCode`

Every endpoint answers **HTTP 200** with `Content-Type: text/html`, even for errors. The real result is the JSON body's
`responseCode` (and `message`), so every API test asserts the HTTP status **and** the body's `responseCode` and
message or data. `ApiClient` parses the body as JSON explicitly because of the `text/html` content type. API01's second
test checks this behaviour first, as the project instructions require.

Observed on 2026-12-18 (direct calls, then the `api` project run):

| API ID | Endpoint | Method | Expected (api_list) | Actual HTTP status | Actual responseCode |
| --- | --- | --- | --- | --- | --- |
| API01 | /api/productsList | GET | 200, products list | 200 | 200 (34 products) |
| API02 | /api/productsList | POST | 405, method not supported | 200 | 405 |
| API03 | /api/brandsList | GET | 200, brands list | 200 | 200 (34 entries) |
| API04 | /api/brandsList | PUT | 405, method not supported | 200 | 405 |
| API05 | /api/searchProduct | POST | 200, searched products | 200 | 200 (top: 14 products) |
| API06 | /api/searchProduct (no `search_product`) | POST | 400, parameter missing | 200 | 400 |
| API07 | /api/verifyLogin | POST | 200, "User exists!" | 200 | 200 |
| API08 | /api/verifyLogin (no `email`) | POST | 400, parameter missing | 200 | 400 |
| API09 | /api/verifyLogin | DELETE | 405, method not supported | 200 | 405 |
| API10 | /api/verifyLogin (invalid details) | POST | 404, "User not found!" | 200 | 404 |
| API11 | /api/createAccount | POST | 201, "User created!" | 200 | 201 |
| API12 | /api/deleteAccount | DELETE | 200, "Account deleted!" | 200 | 200 (404 "Account not found!" when repeated) |
| API13 | /api/updateAccount | PUT | 200, "User updated!" | 200 | 200 |
| API14 | /api/getUserDetailByEmail | GET | 200, user detail | 200 | 200 (404 after the account is deleted) |

`getUserDetailByEmail` does not return the mobile number, although `createAccount`/`updateAccount` accept it.

### Phase 7: Cross-browser stability

Runs on the live site (local, 4-core Windows machine, no retries):

1. Full suite, default workers (2): 102 tests, **92 passed, 10 failed, 10.5 min**.
2. Full suite `--repeat-each=3 --workers=4`: 306 tests, **259 passed, 47 failed, 35.2 min**.

Every failure was classified from its error, page snapshot and trace (`--trace=retain-on-failure` was added on the
command line for runs after the first; the config was not changed). Four failures were real test problems, fixed
below; all others were the site itself.

| Test ID | Agent | What the AI did wrong | Fix applied | Category |
| --- | --- | --- | --- | --- |
| TC09 (and TC20) | page object (`ProductsPage`, pre-existing) | `search()` clicked the search button straight away. The button is `type="button"` and its only handler is an inline script at the end of `<body>`, so a click before that script ran did nothing (run 1, Chromium: URL stayed `/products`). | `search()` calls `waitForScripts()` first, like the other page-object actions that depend on the site's scripts. | flaky |
| TC10 (and TC11, TC22, TC25) | page object (`BasePage`, pre-existing) | `scrollToBottom()` scrolled to the footer as soon as the page was usable. Product images have no fixed size, so the home page grows from about 4,200 to 8,300 px after DOMContentLoaded, pushing the footer back out of view (WebKit: "viewport ratio 0"). | `BasePage.scrollToBottom()`/`scrollToTop()` wait for the `load` event (`waitForStableLayout()`). Measured on all 3 browsers: the layout no longer changes after `load`. | flaky |
| TC26 | healer (Claude Code) | Claude's own `scrollToTop()` (batch 5E) measured the page height before the images finished loading and scrolled the wheel by that amount, which was too short (WebKit: stopped at y=1154). | Same `load` wait before measuring. | flaky |
| TC20 | healer (Claude Code, batch 5C rewrite) | Ran a ~9-page-load flow with 3 add-to-cart calls under the default 60s timeout; passing runs took 59-68s, and 2 WebKit runs timed out while the cart was already correct. | `test.slow()`, as the other long flows (TC01, TC14-16, TC23, TC24) already use. | flaky |

After the fixes, TC09, TC10, TC11, TC20, TC22, TC25 and TC26 were run `--repeat-each=3 --workers=4` on all 3 browsers:
61 of 63 passed. TC20 Chromium hit a "queue full" page. TC25 WebKit failed once: the arrow click registered (after
Playwright waited ~2s for the arrow to stop moving) but the page did not scroll. It was **not reproduced** in 15 further
WebKit runs (3 workers) and is left open, unexplained, rather than patched on a guess.

**Per-test results of runs 1 and 2 combined** (passed/attempts; 4 attempts per test per browser, 4 per API test):

| Test ID | chromium | firefox | webkit | api | Flaky? | Root cause of failures |
| --- | --- | --- | --- | --- | --- | --- |
| TC01 | 4/4 | 3/4 | 4/4 | - | site | `page.goto` timeout (30s) |
| TC02 | 4/4 | 3/4 | 4/4 | - | site | "queue full" page |
| TC03 | 4/4 | 3/4 | 4/4 | - | site | "queue full" page |
| TC04 | 2/4 | 4/4 | 4/4 | - | site | "queue full" page; `/logout` returned HTTP 500 |
| TC05 | 3/4 | 4/4 | 4/4 | - | site | Cloudflare 520 page |
| TC06 | 4/4 | 2/4 | 4/4 | - | site | "queue full" page |
| TC07 | 4/4 | 4/4 | 4/4 | - | no | - |
| TC08 | 4/4 | 4/4 | 4/4 | - | no | - |
| TC09 | 2/4 | 4/4 | 4/4 | - | **test (fixed)** | search clicked before its script (fixed); "queue full" page |
| TC10 | 3/4 | 4/4 | 3/4 | - | **test (fixed)** | layout shift after scroll (fixed); "queue full" page |
| TC11 | 4/4 | 4/4 | 4/4 | - | no | - |
| TC12 | 3/4 | 2/4 | 1/4 | - | site | `add_to_cart` HTTP 520 or no response in 10s; "queue full"; `page.goto` timeout |
| TC13 | 3/4 | 3/4 | 2/4 | - | site | `add_to_cart` HTTP 503; Cloudflare 520 pages; `page.goto` timeout |
| TC14 | 2/4 | 2/4 | 3/4 | - | site | `add_to_cart` HTTP 503 or no response; "queue full" page |
| TC15 | 2/4 | 2/4 | 2/4 | - | site | `add_to_cart` HTTP 503; Cloudflare 520; "queue full" page |
| TC16 | 2/4 | 3/4 | 4/4 | - | site | `createAccount` API HTTP 520 (fixture setup); "queue full" page |
| TC17 | 4/4 | 4/4 | 3/4 | - | site | page never reached DOMContentLoaded in 30s |
| TC18 | 4/4 | 4/4 | 4/4 | - | no | - |
| TC19 | 4/4 | 4/4 | 4/4 | - | no | - |
| TC20 | 3/4 | 2/4 | 1/4 | - | **test (fixed)** | 60s budget too small (fixed); "queue full" / 520 pages |
| TC21 | 4/4 | 3/4 | 3/4 | - | site | "queue full" page |
| TC22 | 3/4 | 4/4 | 4/4 | - | site | `add_to_cart` no response in 10s |
| TC23 | 4/4 | 3/4 | 3/4 | - | site | `add_to_cart` HTTP 503; "queue full" page |
| TC24 | 4/4 | 3/4 | 2/4 | - | site | "queue full" page |
| TC25 | 4/4 | 4/4 | 4/4 | - | no (1 open WebKit failure in the verification run) | see above |
| TC26 | 4/4 | 3/4 | 3/4 | - | **test (fixed)** | wheel scroll too short (fixed); "queue full" page |
| Smoke: home logo | 3/4 | 3/4 | 3/4 | - | site | `page.goto` timeout; "queue full" page |
| Smoke: API user login/logout | 4/4 | 3/4 | 4/4 | - | site | "queue full" page |
| API01–API14 | - | - | - | 72/72 | no | - |

**Full suite after the fixes** (default workers, 2026-12-20): 102 tests, **100 passed, 2 failed, 10.7 min**. Both
failures were the site: TC16 Firefox (`add_to_cart/2` got no response in 10s) and TC24 Firefox ("queue full" page).

**Suite size and run time:** 102 tests = 26 UI cases × 3 browsers (78) + 18 API tests (14 scenarios) + 6 smoke
tests. A full local run with the default 2 workers took 10.5-10.7 min.

**Not met: "full suite green 3 runs in a row".** The remaining failures come from the live site, which under
parallel load answers with "This website is under heavy load (queue full)", Cloudflare 520 pages, HTTP 500/503/520
on `add_to_cart`, `/logout` and `createAccount`, or no response within the timeouts. They cannot be fixed in the
tests without retries, longer waits or weaker assertions, which the roadmap rules out. The UI flows with the most page
loads (TC12-TC16, TC20, TC23, TC24) are hit most. The API project was green in every run.

### Phase 8: GitHub Actions

`.github/workflows/playwright.yml` runs one job per project (chromium, firefox, webkit, api), merges the blob reports
into one HTML report and, on pushes to `main` only, deploys it to GitHub Pages. In CI the config uses the `blob`,
`junit` and `github` reporters; `github` was added after the first two runs because without it the failing tests could
not be seen without downloading artifacts. Actions were moved to their Node 24 majors after run 1 warned that the v4
releases target the deprecated Node 20 runtime.

First runs on branch `ci/github-actions` (retries 2 and workers 2 in CI, from `playwright.config.ts`):

| Run | Commit | chromium | firefox | webkit | api |
| --- | --- | --- | --- | --- | --- |
| 1 | `38ddb04` | failed (7.0 min) | passed | passed | passed |
| 2 | `1b87d7c` | failed (7.0 min) | passed | passed | passed |
| 3 | `2ac510c` | passed, 5 flaky | passed, 3 flaky | passed, 2 flaky | **failed: 18/18, HTTP 403** |

- Runs 1 and 2: the failing Chromium tests are not known. Those runs had no `github` reporter, and job logs and
  artifacts need a signed-in GitHub account; the reports are in the run's `playwright-report` artifact.
- Run 3, browser jobs: every first-attempt failure was the site ("queue full" HTTP 503 on pages and on the
  `createAccount`/`deleteAccount` API calls made by fixtures, `/logout` not completing, pages not loading). All
  passed on retry.
- Run 3, api job: every request got **HTTP 403 with an empty body**, on all retries, while the same tests passed in
  runs 1 and 2 and locally. This is most likely the site's Cloudflare front end refusing non-browser requests from
  GitHub-hosted runner IPs at that time. It is a limitation of running against the public site from CI. It is not
  worked around: sending a browser User-Agent to get past the site's bot protection would be evasion, not a fix.

Later runs for PR #8 (commit `2aa81f4`, push run `50576169541` and pull_request run `50580911258`): chromium and
webkit failed **all 28 tests on every retry**, including the seed test that only checks the home page logo, while
firefox and api passed in the same runs, and run `50576436745` on `ci/jenkins` was fully green. On the failing jobs
the site refused the runner: the fixtures' API calls got HTTP 403 with an empty body (webkit) or an HTTP 200 HTML page
with a JavaScript challenge script instead of JSON (chromium), and the browsers never got the real home page. The
public site's bot protection blocks some GitHub-hosted runner IPs some of the time. These failures say nothing about
the tests; re-running the failed jobs (a new runner) or running on a self-hosted runner or the local Jenkins avoids
them. The workflow does not hide them, and the test jobs should not be required checks while this lasts.

CI load changes after these runs (approved by the repository owner): `push` runs only for `main`, so a branch with a
pull request is tested once (by the `pull_request` run) instead of twice, and each test job runs with `--workers=1`
instead of the config's CI default of 2. Jenkins keeps 2 workers. Whether this reduces the site's "queue full" and 520
responses still has to be shown by later runs; it cannot help when the site blocks a runner outright.

After GitHub Pages was enabled, the re-run of `main` run 23 (push) deployed the report. A manual run on `main`
(run 24) passed but skipped the deploy, because the deploy job only accepted `push` events; it now also runs for
`workflow_dispatch` on `main`.

Runs on `main` after the CI load changes (`--workers=1` per job, 2 retries). Counts come from the `github`
reporter's run summary on each job; "flaky" means the test failed and then passed on a retry.

| Run | Event, commit | chromium | firefox | webkit | api | Pages deploy |
| --- | --- | --- | --- | --- | --- | --- |
| 21 (attempt 1) | push, `3671c82` | 27 passed, 1 flaky (TC01) | 27 passed, 1 flaky (TC14) | 27 passed, 1 flaky (TC14) | 18 passed | failed: Pages not enabled (HTTP 404) |
| 23 (attempt 2) | push, `f5ca55e` | 27 passed, 1 flaky (TC16) | 23 passed, 5 flaky (smoke, TC02, TC03, TC15, TC19) | 27 passed, 1 flaky (smoke) | 18 passed | **deployed** |
| 24 | manual, `f5ca55e` | 28 passed | 26 passed, 2 flaky (TC01, TC13) | 28 passed | 18 passed | skipped (push only) |
| 27 (attempt 1) | manual, `c2f4129` | 28 passed (1.8 min) | 27 passed, 1 flaky (TC03) (2.4 min) | 27 passed, 1 flaky (smoke) (2.7 min) | 18 passed (8.7 s) | **deployed**: first manual run to publish the report |
| 31 | manual, `aaa7b12` | 26 passed, 2 flaky (TC15, TC23) | 27 passed, 1 flaky (TC19) | 26 passed, 2 flaky (TC11, TC20) | 18 passed (8.7 s) | **deployed** |

No test failed after its retries in these runs. One first-attempt failure was confirmed as the site from its error
text: in run 21, TC14 on Firefox hit a "queue full" HTTP 503 on the `deleteAccount` cleanup call. TC14 on WebKit
in run 21 and TC20 on Firefox in run 23 (attempt 1) timed out waiting for the "Added!" cart modal, which matches the
`add_to_cart` failures traced in Phase 7 but was not confirmed with a trace. TC01 on Chromium in run 21 did not
get the "Account Deleted!" page; the cause was not confirmed. The causes of the other flaky entries
were not inspected: traces and artifacts need a signed-in GitHub account.

Run 30 (push, `aaa7b12`, the merge of a documentation-only change) is left out of the table because it never
finished cleanly. In attempt 1 the site refused two runners: webkit failed all 28 tests on every retry (13.4 min
instead of about 3) and api failed all 18 because every request got an HTTP 200 HTML page instead of JSON. Chromium
and firefox passed in the same run, the 18 API tests passed locally on the same commit (11.6 s), and the deploy
published the report with those failures. Re-running the failed jobs gave webkit a runner that was not blocked
(25 passed, 3 flaky), but api got the HTML page again in attempts 2 and 3. Attempt 4 was cancelled when manual run 31
started on `main` (the workflow allows one run per branch at a time), and run 31 passed and deployed.

The re-runs also exposed a workflow bug. Each attempt uploads another Pages artifact named `github-pages` to the same
run, and `deploy-pages` then failed with
`Multiple artifacts named "github-pages" were unexpectedly found for this workflow run. Artifact count is 4.` The Pages artifact is now named `github-pages-<run attempt>` in both
`upload-pages-artifact` (`name`) and `deploy-pages` (`artifact_name`), so a re-run deploys its own copy.

Run 33 (push, `71eb692`, the merge of that fix) was blocked again on one runner: webkit failed all 28 tests in
12.9 min, with the fixtures' API calls getting an HTTP 200 HTML page instead of JSON and the UI checks not
finding the page content, while chromium (28 passed), firefox (28 passed) and api (18 passed) passed in the same run. Most of
the blocked `main` runs on this day came from merging documentation-only changes, and each merge ran the full suite
against the live site. The `push` and `pull_request` triggers now have `paths-ignore: ['**.md', 'docs/**']`, so a
change that touches only Markdown files or `docs/` starts no run; any other change, and "Run workflow", still runs
the whole suite.

### Phase 9: Jenkins

The `Jenkinsfile` and the `jenkins/` setup were run by the repository owner on a local Jenkins (Docker Desktop,
Jenkins 2.580.3); screenshots are in `docs/images/`. Build #2 of the Pipeline-from-SCM job:

| Evidence | Result |
| --- | --- |
| Stage view (`jenkins-stage-view.png`) | Checkout 1s, Install 10s, Lint 2s, Test 10 min, post actions (JUnit, HTML Publisher) all green |
| Playwright report (`jenkins-playwright-report.png`) | 102 tests: 99 passed, 0 failed, 3 flaky, 0 skipped; total time 10.1 min |
| Flaky tests (`jenkins-flaky-tests.png`) | all WebKit, each passed on a retry: framework smoke (API-created user log in/out), TC01, TC24 |
| Test result trend (`jenkins-test-trend.png`) | builds #1 and #2 |

The Docker Pipeline plugin shared the Jenkins workspace with the Playwright container as intended (Install, Lint and
Test ran in it). Unlike the GitHub-hosted runners, the local machine was not blocked by the site's bot protection.

Build #6 (2026-12-21, still on `ci/jenkins`) failed on TC18 in Chromium, on all three attempts, at the same step:

| Test ID | Agent | What the AI did wrong | Fix applied | Category |
| --- | --- | --- | --- | --- |
| TC18 | generator (Claude Code) | Clicked "Men" as soon as the products were visible. The panels open through Bootstrap, loaded at the end of `<body>`; the retry trace shows the click landing just before that script was ready, so the panel never opened. With the script delayed by 2 s, the click was lost in 2 of 2 tries, and worked in 2 of 2 after waiting for the scripts. | `waitForScripts()` before the "Men" click, and in `openCategory()` of `HomePage` and `ProductsPage`. | flaky |
