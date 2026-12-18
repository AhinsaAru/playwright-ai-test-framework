import { expect, test } from '@fixtures';

test('TC07 Verify Test Cases Page', async ({ page, homePage, testCasesPage }) => {
  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  // The hero carousel has a second "Test Cases" button; the header link is the one under test.
  await homePage.header.goToTestCases();
  await expect(page).toHaveURL(/\/test_cases$/);
  await expect(page).toHaveTitle('Automation Practice Website for UI Testing - Test Cases');
  await expect(testCasesPage.isLoaded()).toBeVisible();
  await expect(testCasesPage.testCaseTitles).toHaveCount(26);
  await expect(testCasesPage.testCaseTitles.first()).toHaveText('Test Case 1: Register User');
});
