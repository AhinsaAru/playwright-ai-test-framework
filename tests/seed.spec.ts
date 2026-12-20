import { expect, test } from '@fixtures';

test('homepage displays the Automation Exercise logo', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('img', { name: 'Website for automation practice' })).toBeVisible();
});
