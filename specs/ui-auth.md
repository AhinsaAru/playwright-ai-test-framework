# UI test plan: Authentication (TC01–TC05)

| | |
| --- | --- |
| Application | https://automationexercise.com (`baseURL` in `playwright.config.ts`) |
| Source of steps | Official cases on https://automationexercise.com/test_cases |
| Seed test | `tests/seed.spec.ts` |
| Live-site check | 2026-12-18, Microsoft Edge (Chromium), 1280×720, ad hosts blocked |
| Scope | TC01, TC02, TC03, TC04, TC05 |

## Conventions for every case

- **Starting state:** a fresh browser context: logged out, empty cart, no cookies.
  Cases must not depend on each other and can run in any order.
- **Ads:** the `adBlock` fixture (included in `@fixtures`) blocks ad and consent hosts.
  Without it, banner ads and full-screen vignettes can cover the page and intercept clicks.
- **User fixtures** (from `fixtures/testUser.ts`):
  - `testUser`: an account created through the API before the test and deleted after it.
    Use it when a case needs an **existing, registered** user.
  - `newUser`: unique user data that is **not** registered yet; deleted after the test if it exists.
    Use it when a case registers through the UI.
- **Element hooks:** the site marks form controls with `data-qa`, and the config maps
  `getByTestId()` to `data-qa`.
- **Heading text:** the login and signup headings on `/login` are shown as written.
  Most other headings are stored in title case and displayed in upper case through CSS.
- "Step" is the user action; "Expected result" is what must be true after it.

---

## TC01: Register User

**Preconditions**
- Fixture: `newUser`. The email is not registered yet.
- Logged out.

**Test data**
- Every field from `newUser`: name, email, password, title (Mr/Mrs), date of birth (day/month/year),
  first name, last name, company, address, address 2, country, state, city, zipcode, mobile number.
- Country must be one of: India, United States, Canada, Australia, Israel, New Zealand, Singapore.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads: the logo is visible and the "Features Items" heading is shown. The "Home" nav link is highlighted (orange). |
| 2 | Click "Signup / Login" in the header. | URL is `/login`. The heading "New User Signup!" is visible. |
| 3 | Enter the name (`signup-name`) and email (`signup-email`). Click "Signup" (`signup-button`). | URL is `/signup`. The heading "Enter Account Information" is visible (shown as ENTER ACCOUNT INFORMATION), as is the "Address Information" section. |
| 4 | Check the pre-filled fields. | Name is pre-filled with the name from step 3. Email is pre-filled and **disabled**. |
| 5 | Select a title (Mr/Mrs). Enter the password. Select day, month and year of birth. | Values are accepted. |
| 6 | Check "Sign up for our newsletter!" and "Receive special offers from our partners!". | Both checkboxes are checked. |
| 7 | Fill first name, last name, company, address, address 2, country, state, city, zipcode and mobile number. | Values are accepted. |
| 8 | Click "Create Account" (`create-account`). | URL is `/account_created`. "Account Created!" (`data-qa="account-created"`) is visible, with the text "Congratulations! Your new account has been successfully created!". |
| 9 | Click "Continue" (`continue-button`). | URL is `/`. The header shows "Logged in as <name>", plus "Logout" and "Delete Account" links. "Signup / Login" is no longer shown. |
| 10 | Click "Delete Account" in the header. | URL is `/delete_account`. "Account Deleted!" (`data-qa="account-deleted"`) is visible, with the text "Your account has been permanently deleted!". |
| 11 | Click "Continue". | URL is `/`. The header shows "Signup / Login" again and no "Logged in as" entry. |

**Success criteria:** the account is created, the user is logged in automatically, and the account is deleted through the UI.
**Failure conditions:** any heading or message is missing, or the user is not logged in after step 9.
**Cleanup:** `newUser` teardown deletes the account through the API if step 10 did not run (a 404 there is expected and fine).

**Site differences**
- Official step 13 says click "Create Account button". The button text is "Create Account".
- Required fields (marked `*`, HTML `required`): name, email, password, first name, last name, address,
  country, state, city, zipcode, mobile number. Title, date of birth, company, address 2 and both
  checkboxes are optional. The official steps do not say which fields are mandatory.

---

## TC02: Login User with correct email and password

**Preconditions**
- Fixture: `testUser` (registered through the API).
- Logged out.

**Test data**
- `testUser.email`, `testUser.password`, `testUser.name`.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads: "Features Items" heading visible. |
| 2 | Click "Signup / Login". | URL is `/login`. The heading "Login to your account" is visible. |
| 3 | Enter the email (`login-email`) and password (`login-password`). | Values are accepted. |
| 4 | Click "Login" (`login-button`). | URL is `/`. The header shows "Logged in as <testUser.name>". |
| 5 | Click "Delete Account". | URL is `/delete_account`. "Account Deleted!" is visible. |
| 6 | (Not in the official steps, but needed to finish the flow.) Click "Continue". | URL is `/`. The user is logged out. |

**Success criteria:** login succeeds with valid credentials and shows the user's name.
**Failure conditions:** an error is shown, the URL stays on `/login`, or the wrong name is displayed.
**Cleanup:** the account is deleted in step 5. `testUser` teardown accepts the resulting 404.

**Site differences**
- The official steps end at "Verify that 'ACCOUNT DELETED!' is visible". The "Continue" step is added here so the case ends in a known state. It is optional.

---

## TC03: Login User with incorrect email and password

**Preconditions**
- None. No fixture user is needed.
- Logged out.

**Test data**
- An email that is not registered, unique per run (e.g. `uniqueEmail('nobody')` from `utils/data/userFactory.ts`).
- Any password, e.g. `WrongPass1`.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Click "Signup / Login". | URL is `/login`. "Login to your account" is visible. |
| 3 | Enter the unregistered email and the password. | Values are accepted. |
| 4 | Click "Login". | URL stays `/login`. The error "Your email or password is incorrect!" is visible in the login form. The header still shows "Signup / Login" and no "Logged in as". |

**Success criteria:** the error is shown and the user stays logged out.
**Failure conditions:** login succeeds, or no error appears.

**Negative/edge notes (optional extensions, not in the official case)**
- Both login fields are HTML-`required` and the email field is `type="email"`. An empty or badly formatted value
  is blocked by browser validation before any request is sent, and no site error appears.
- To cover "correct email, wrong password", use `testUser.email` with a wrong password. The same error is expected.

**Site differences:** none found.

---

## TC04: Logout User

**Preconditions**
- Fixture: `testUser`.
- Logged out.

**Test data**
- `testUser.email`, `testUser.password`, `testUser.name`.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Click "Signup / Login". | URL is `/login`. "Login to your account" is visible. |
| 3 | Enter the email and password, then click "Login". | URL is `/`. "Logged in as <testUser.name>" is visible. |
| 4 | Click "Logout" in the header. | URL is `/login`. "Login to your account" is visible. The header shows "Signup / Login" and no "Logged in as", "Logout" or "Delete Account". |

**Success criteria:** the user is logged out and lands on the login page.
**Failure conditions:** the URL is not `/login`, or the logged-in header entries remain.
**Cleanup:** `testUser` teardown deletes the account.

**Site differences:** none found.

---

## TC05: Register User with existing email

**Preconditions**
- Fixture: `testUser`. Its email is already registered.
- Logged out.

**Test data**
- Any name (e.g. `testUser.name`) and `testUser.email`.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Click "Signup / Login". | URL is `/login`. "New User Signup!" is visible. |
| 3 | Enter the name and the already-registered email in the signup form. | Values are accepted. |
| 4 | Click "Signup". | The URL changes to `/signup`, but the account form is **not** shown: the page still shows the login and signup forms. The error "Email Address already exist!" is visible in the signup form. |

**Success criteria:** the error is shown and no second account is started.
**Failure conditions:** the "Enter Account Information" form appears, or no error is shown.
**Cleanup:** `testUser` teardown deletes the account.

**Site differences**
- After the failed signup, the URL is `/signup`, not `/login`, even though the page shows the login and signup forms with the error. The official steps do not mention the URL, so do not assert `/login` here.
- The error text has a grammar mistake: "already exist!", not "exists". Assert the site's text exactly.
