import { expect, test } from '@fixtures';

test('TC12 Add Products in Cart', async ({ page, homePage, productsPage, cartPage }) => {
  const { cartModal } = productsPage;
  // The first two cards on /products (specs/ui-cart.md test data).
  const expected = [
    { name: 'Blue Top', price: 'Rs. 500' },
    { name: 'Men Tshirt', price: 'Rs. 400' },
  ];

  await homePage.open();
  await expect(homePage.isLoaded()).toBeVisible();

  await homePage.header.goToProducts();
  await expect(page).toHaveURL(/\/products$/);
  await expect(productsPage.allProductsHeading).toBeVisible();
  await expect(productsPage.productNames.nth(0)).toHaveText(expected[0].name);
  await expect(productsPage.productNames.nth(1)).toHaveText(expected[1].name);

  await productsPage.hoverProduct(0);
  const overlay = productsPage.productOverlay(0);
  await expect(overlay).toBeVisible();
  await expect(overlay).toContainText(expected[0].price);
  await expect(overlay).toContainText(expected[0].name);
  await expect(overlay).toContainText('Add to cart');

  await productsPage.addProductToCartFromOverlay(0);
  await expect(cartModal.title).toBeVisible();
  await cartModal.continueShopping();
  await expect(cartModal.root).toBeHidden();
  await expect(page).toHaveURL(/\/products$/);

  await productsPage.addProductToCartFromOverlay(1);
  await expect(cartModal.title).toBeVisible();
  await cartModal.viewCart();
  await expect(page).toHaveURL(/\/view_cart$/);

  await expect(cartPage.cartRows).toHaveCount(2);
  for (const { name, price } of expected) {
    await expect(cartPage.row(name)).toBeVisible();
    await expect(cartPage.rowPrice(name)).toHaveText(price);
    await expect(cartPage.rowQuantity(name)).toHaveText('1');
    // Quantity 1, so Total = Price.
    await expect(cartPage.rowTotal(name)).toHaveText(price);
  }
});
