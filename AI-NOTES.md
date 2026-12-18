# AI mistakes and human fixes

Record every mistake made by the Playwright planner, generator, or healer and
the corresponding human correction. Do not add entries for mistakes that were
not observed.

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
