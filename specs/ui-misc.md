# UI test plan: Miscellaneous (TC06, TC07, TC10, TC25, TC26)

| | |
| --- | --- |
| Application | https://automationexercise.com (`baseURL` in `playwright.config.ts`) |
| Source of steps | Official cases on https://automationexercise.com/test_cases |
| Seed test | `tests/seed.spec.ts` |
| Live-site check | 2026-12-18, Microsoft Edge (Chromium), 1280×720, ad hosts blocked |
| Scope | TC06, TC07, TC10, TC25, TC26 |

## Conventions for every case

- **Starting state:** a fresh browser context, logged out. Cases are independent.
- **Ads:** the `adBlock` fixture (from `@fixtures`) must be active.
- **No user fixture** is needed in this file.
- **Headings:** stored in title case and displayed in upper case through CSS. For example, "Get In Touch" displays as GET IN TOUCH.
- **Viewport:** the scroll cases (TC25, TC26) depend on the viewport. They were checked at 1280×720, where the home page
  is about 7,600 px tall.

---

## TC06: Contact Us Form

**Preconditions:** none. Logged out.

**Test data**
- `buildContactMessage()` from `utils/data/userFactory.ts`: name, email (unique `@example.com`), subject, message.
- A small file to upload, e.g. a text file. **`utils/data/files/` is empty today.** Either add a fixture file there
  (e.g. `sample-upload.txt`) or pass the file from memory (name, MIME type, contents).

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Click "Contact us" in the header. | URL is `/contact_us`. The headings "Contact Us", "Get In Touch" and "Feedback For Us" are visible. |
| 3 | Fill Name (`name`), Email (`email`), Subject (`subject`) and "Your Message Here" (`message`). | Values are accepted. |
| 4 | Choose the file in the upload input (`input[name="upload_file"]`). | The file is attached. |
| 5 | Click "Submit" (`submit-button`). | A native browser **confirm** dialog opens with the text "Press OK to proceed!". |
| 6 | Accept the dialog (OK). | The form submits and the page reloads on `/contact_us`. The message "Success! Your details have been submitted successfully." is visible in the contact section, and a "Home" button appears. |
| 7 | Click the "Home" button under the message. | URL is `/`. Home page loads ("Features Items" visible). |

**Success criteria:** the dialog is accepted, the success message shows, and "Home" returns to the home page.
**Failure conditions:** no dialog, no success message, or "Home" does not land on `/`.

**Negative/edge notes (optional)**
- Only **Email** is HTML-`required`. The other fields are optional. An empty email is blocked by browser validation, and no dialog opens.
- Dismissing the dialog (Cancel) should leave the form unsent, with no success message.

**Site differences**
- The OK button belongs to a **native browser dialog** (`confirm`), not a page element. Register the dialog handler
  before clicking Submit. Playwright dismisses unhandled dialogs, so without a handler the form is **not** sent.
- The header link text is "Contact us" (lower-case "us"), not "Contact Us".
- The footer also has a hidden success box (`#success-subscribe`) holding success text. Scope the success assertion to the
  contact section (`#contact-page`) so it does not match that hidden box.
- The "Home" button in step 7 is a separate button under the success message, not the header "Home" link. Both go to `/`.

---

## TC07: Verify Test Cases Page

**Preconditions:** none. Logged out.

**Test data:** none.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Click "Test Cases" in the **header**. | URL is `/test_cases`. |
| 3 | Check the page. | The page title is "Automation Practice Website for UI Testing - Test Cases". The heading "Test Cases" is visible. 26 entries titled "Test Case N: …" are listed. |

**Success criteria:** the user lands on `/test_cases` and the list of cases is shown.
**Failure conditions:** wrong URL, missing heading, or an empty list.

**Site differences**
- The home page has **two** "Test Cases" links: one in the header nav, one as a button in the hero carousel (`#slider-carousel`).
  Both go to `/test_cases`. Scope the click to the header so the locator matches only one element.
- The case titles are collapsed accordions; their steps are only visible after expanding. The official case only needs the page itself.

---

## TC10: Verify Subscription in home page

**Preconditions:** none. Logged out.

**Test data:** a unique email, e.g. `uniqueEmail('sub')`.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. |
| 2 | Scroll down to the footer. | The footer is in view. |
| 3 | Check the footer. | The heading "Subscription" is visible, with an email input (placeholder "Your email address") and an arrow button (`#subscribe`). |
| 4 | Enter the email and click the arrow button. | The URL stays `/` (no reload). "You have been successfully subscribed!" is visible. |

**Success criteria:** the success message appears.
**Failure conditions:** no message, or the page reloads or navigates.

**Site differences**
- The success message is **temporary**: visible straight after the click and hidden again after about 1.5 seconds.
  Assert it straight after the click with an auto-waiting check. Do not add a fixed wait first.
- The email input is `type="email"` and `required`. Invalid or empty input is blocked by browser validation, and no message appears.
- The arrow button is icon-only, with no accessible name or `data-qa`. Use its id.

---

## TC25: Verify Scroll Up using 'Arrow' button and Scroll Down functionality

**Preconditions:** none. Logged out. Viewport 1280×720 (or any desktop size).

**Test data:** none.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads. Scroll position is at the top. The scroll-up arrow (`#scrollUp`) is **not** visible. |
| 2 | Scroll down to the bottom of the page. | The page has scrolled (vertical position > 0). |
| 3 | Check the footer. | "Subscription" is visible in the viewport. The scroll-up arrow is now visible in the bottom-right corner. |
| 4 | Click the scroll-up arrow. | The page scrolls back up with an animation (about 2 seconds) until the vertical position is 0. |
| 5 | Check the top of the page. | The carousel heading "Full-Fledged practice website for Automation Engineers" is visible **within the viewport**. |

**Success criteria:** the arrow brings the page back to the top, and the hero text is on screen.
**Failure conditions:** the arrow never appears, or the page does not return to the top.

**Site differences**
- The arrow only appears after scrolling down. Do not look for it at the top of the page.
- Step 4 is an animated scroll. Wait for the position or viewport condition with an auto-retrying check, not a fixed sleep.
- The carousel has 3 slides, and **all three** use the same heading text, "Full-Fledged practice website for Automation Engineers".
  Only the active slide is visible, so scope the check to the visible one or take the first visible match.
  "Visible" alone is not enough: check that it is inside the viewport (e.g. `toBeInViewport`).
- The arrow is icon-only (`<a id="scrollUp" href="#top">`), with no accessible name.

---

## TC26: Verify Scroll Up without 'Arrow' button and Scroll Down functionality

**Preconditions:** none. Logged out. Viewport 1280×720 (or any desktop size).

**Test data:** none.

**Steps**

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `/`. | Home page loads, at the top. |
| 2 | Scroll down to the bottom of the page (e.g. by scrolling the footer into view or with the mouse wheel). | "Subscription" is visible in the viewport. |
| 3 | Scroll back up to the top **without** using the arrow (e.g. scroll the header into view, the mouse wheel, or the Home key). | The vertical position is 0. |
| 4 | Check the top of the page. | "Full-Fledged practice website for Automation Engineers" is in the viewport. The scroll-up arrow is hidden again. |

**Success criteria:** the hero text is in the viewport after scrolling up by hand.
**Failure conditions:** the page is not at the top, or the hero text is out of the viewport.

**Site differences**
- The same notes about the heading as TC25 (three slides with the same heading text; check `toBeInViewport`).
- The case does not exercise any site feature: it scrolls the browser, which always works. Its value is mostly as
  a check that the hero and footer render. Keep it simple and do not over-assert.
