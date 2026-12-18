import { expect, test } from '@fixtures';

const rupees = (text: string | null): number => Number((text ?? '').replace(/\D/g, ''));

test('TC13 Verify Product quantity in Cart', async ({
  page,
  homePage,
  productDetailPage,
  cartPage,
}) => {
  const quantity = 4;

  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();
  const name = (await homePage.featuresItemNames.first().textContent())?.trim() ?? '';

  await homePage.viewFeatureProductByIndex(0);
  await expect(page).toHaveURL(/\/product_details\/\d+$/);
  await expect(productDetailPage.isLoaded()).toBeVisible();
  await expect(productDetailPage.productName).toHaveText(name);
  await expect(productDetailPage.category).toBeVisible();
  await expect(productDetailPage.price).toBeVisible();
  await expect(productDetailPage.availability).toBeVisible();
  await expect(productDetailPage.condition).toBeVisible();
  await expect(productDetailPage.brand).toBeVisible();
  await expect(productDetailPage.quantityInput).toHaveValue('1');
  const unitPrice = rupees(await productDetailPage.price.textContent());

  await productDetailPage.setQuantity(quantity);
  await expect(productDetailPage.quantityInput).toHaveValue(String(quantity));

  await productDetailPage.addToCart();
  await expect(productDetailPage.cartModal.title).toBeVisible();
  await productDetailPage.cartModal.viewCart();
  await expect(page).toHaveURL(/\/view_cart$/);

  await expect(cartPage.cartRows).toHaveCount(1);
  await expect(cartPage.row(name)).toBeVisible();
  await expect(cartPage.rowQuantity(name)).toHaveText(String(quantity));
  await expect(cartPage.rowTotal(name)).toHaveText(`Rs. ${unitPrice * quantity}`);
});
