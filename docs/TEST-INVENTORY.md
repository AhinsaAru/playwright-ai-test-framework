# Test inventory

This inventory covers the 26 UI cases and 14 API scenarios published by
[Automation Exercise](https://automationexercise.com/test_cases) and its
[API list](https://automationexercise.com/api_list). All 40 are implemented:
UI specs in `tests/ui/` (`tcNN-*.spec.ts`) and API specs in `tests/api/`
(`apiNN-*.spec.ts`). Update a status only when the corresponding work and
review support it; a UI test is not **Done** until it passes on Chromium,
Firefox, and WebKit. Intermittent failures caused by the live site are
recorded in [AI-NOTES.md](../AI-NOTES.md), not here.

For UI rows, `playwright-test-generator` is the drafting owner and
`qa-reviewer` performs mandatory AI review. For API rows,
`api-test-engineer` is the implementation owner and `qa-reviewer` performs
mandatory AI review. The repository owner then personally checks the tests.

## UI scenarios

| ID | Title | Owner agent | Status |
| --- | --- | --- | --- |
| TC01 | Register User | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC02 | Login User with correct email and password | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC03 | Login User with incorrect email and password | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC04 | Logout User | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC05 | Register User with existing email | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC06 | Contact Us Form | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC07 | Verify Test Cases Page | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC08 | Verify All Products and product detail page | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC09 | Search Product | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC10 | Verify Subscription in home page | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC11 | Verify Subscription in Cart page | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC12 | Add Products in Cart | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC13 | Verify Product quantity in Cart | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC14 | Place Order: Register while Checkout | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC15 | Place Order: Register before Checkout | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC16 | Place Order: Login before Checkout | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC17 | Remove Products From Cart | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC18 | View Category Products | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC19 | View & Cart Brand Products | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC20 | Search Products and Verify Cart After Login | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC21 | Add review on product | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC22 | Add to cart from Recommended items | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC23 | Verify address details in checkout page | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC24 | Download Invoice after purchase order | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC25 | Verify Scroll Up using 'Arrow' button and Scroll Down functionality | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |
| TC26 | Verify Scroll Up without 'Arrow' button and Scroll Down functionality | `playwright-test-generator` | Passing on Chromium, Firefox, WebKit |

## API scenarios

API tests run in the browser-less `api` project, so the Chromium, Firefox and
WebKit requirement does not apply to them. "Passing" means the spec passes
locally; it becomes **Done** after `qa-reviewer` review.

| ID | Title | Owner agent | Status |
| --- | --- | --- | --- |
| API01 | Get All Products List | `api-test-engineer` | Done (reviewed; passing in the api project) |
| API02 | POST To All Products List | `api-test-engineer` | Done (reviewed; passing in the api project) |
| API03 | Get All Brands List | `api-test-engineer` | Done (reviewed; passing in the api project) |
| API04 | PUT To All Brands List | `api-test-engineer` | Done (reviewed; passing in the api project) |
| API05 | POST To Search Product | `api-test-engineer` | Done (reviewed; passing in the api project) |
| API06 | POST To Search Product without search_product parameter | `api-test-engineer` | Done (reviewed; passing in the api project) |
| API07 | POST To Verify Login with valid details | `api-test-engineer` | Done (reviewed; passing in the api project) |
| API08 | POST To Verify Login without email parameter | `api-test-engineer` | Done (reviewed; passing in the api project) |
| API09 | DELETE To Verify Login | `api-test-engineer` | Done (reviewed; passing in the api project) |
| API10 | POST To Verify Login with invalid details | `api-test-engineer` | Done (reviewed; passing in the api project) |
| API11 | POST To Create/Register User Account | `api-test-engineer` | Done (reviewed; passing in the api project) |
| API12 | DELETE METHOD To Delete User Account | `api-test-engineer` | Done (reviewed; passing in the api project) |
| API13 | PUT METHOD To Update User Account | `api-test-engineer` | Done (reviewed; passing in the api project) |
| API14 | GET user account detail by email | `api-test-engineer` | Done (reviewed; passing in the api project) |
