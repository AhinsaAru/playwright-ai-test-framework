import { expect, test } from '@fixtures';
import { buildContactMessage } from '@utils/data/userFactory';

test('TC21 Add review on product', async ({ page, homePage, productsPage, productDetailPage }) => {
  const reviewer = buildContactMessage();

  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await homePage.header.goToProducts();
  await expect(page).toHaveURL(/\/products$/);
  await expect(productsPage.allProductsHeading).toBeVisible();

  await productsPage.viewProductByIndex(0);
  await expect(page).toHaveURL(/\/product_details\/\d+$/);
  const detailUrl = page.url();

  await expect(productDetailPage.writeYourReviewTab).toBeVisible();
  await expect(productDetailPage.writeYourReviewTabItem).toHaveClass(/\bactive\b/);
  await expect(productDetailPage.reviewNameInput).toBeVisible();
  await expect(productDetailPage.reviewEmailInput).toBeVisible();
  await expect(productDetailPage.reviewTextInput).toBeVisible();
  await expect(productDetailPage.submitReviewButton).toBeVisible();

  await productDetailPage.submitReview(reviewer.name, reviewer.email, reviewer.message);
  // The message hides again after 2 seconds, so assert straight away with no fixed wait.
  await expect(productDetailPage.reviewSuccessMessage).toBeVisible();
  await expect(page).toHaveURL(detailUrl);
  await expect(productDetailPage.reviewNameInput).toHaveValue('');
  await expect(productDetailPage.reviewEmailInput).toHaveValue('');
  await expect(productDetailPage.reviewTextInput).toHaveValue('');
});
