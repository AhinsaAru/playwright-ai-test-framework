import { expect, test } from '@fixtures';

test('TC18 View Category Products', async ({ page, homePage, productsPage }) => {
  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();
  await expect(homePage.categoryHeading).toBeVisible();
  for (const category of ['Women', 'Men', 'Kids']) {
    await expect(homePage.categoryToggle(category)).toBeVisible();
  }

  await homePage.categoryToggle('Women').click();
  for (const subCategory of ['Dress', 'Tops', 'Saree']) {
    await expect(homePage.subCategoryLink('Women', subCategory)).toBeVisible();
  }

  // The official steps expect "Women - Tops Products" after clicking Dress; the live site shows Dress.
  await homePage.subCategoryLink('Women', 'Dress').click();
  await expect(page).toHaveURL(/\/category_products\/1$/);
  await expect(page).toHaveTitle('Automation Exercise - Dress Products');
  await expect(productsPage.listingTitle).toHaveText('Women - Dress Products');
  await expect(productsPage.productCards.first()).toBeVisible();

  // The panels open through Bootstrap, which loads at the end of <body>; an earlier click is lost.
  await productsPage.waitForScripts();
  await productsPage.categoryToggle('Men').click();
  for (const subCategory of ['Tshirts', 'Jeans']) {
    await expect(productsPage.subCategoryLink('Men', subCategory)).toBeVisible();
  }
  await expect(productsPage.subCategoryLink('Women', 'Dress')).toBeHidden();

  await productsPage.subCategoryLink('Men', 'Tshirts').click();
  await expect(page).toHaveURL(/\/category_products\/3$/);
  await expect(productsPage.listingTitle).toHaveText('Men - Tshirts Products');
  await expect(productsPage.productCards.first()).toBeVisible();
});
