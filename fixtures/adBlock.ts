import { test as base } from '@playwright/test';

/**
 * Hosts serving ads, ad-quality checks, tracking and the Google consent dialog
 * ("Funding Choices"). Blocking them stops banner ads, full-screen vignettes and
 * consent pop-ups from covering the page and intercepting clicks.
 */
const BLOCKED_HOST =
  /(^|\.)(googlesyndication\.com|doubleclick\.net|googleadservices\.com|google-analytics\.com|googletagmanager\.com|googletagservices\.com|fundingchoicesmessages\.google\.com|adtrafficquality\.google|amazon-adsystem\.com|adnxs\.com|criteo\.(com|net)|taboola\.com|outbrain\.com)$|^adservice\.google\./;

export function isBlockedUrl(url: URL): boolean {
  return BLOCKED_HOST.test(url.hostname);
}

/**
 * Ad blocking is attached to the `context` fixture, so it applies automatically to every
 * page (and pop-up) of every UI test, while API-only tests never start a browser.
 */
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route(isBlockedUrl, (route) => route.abort('blockedbyclient'));
    await use(context);
  },

  page: async ({ page }, use) => {
    // Fallback in case the consent dialog is ever served despite the block above. It did not
    // appear during inspection (with or without blocking), so this selector is unverified.
    const consentDialog = page.locator('.fc-consent-root');
    await page.addLocatorHandler(consentDialog, async () => {
      await consentDialog
        .getByRole('button', { name: /consent|accept|agree/i })
        .first()
        .click();
    });
    await use(page);
  },
});
