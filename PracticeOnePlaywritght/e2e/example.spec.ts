import {test, expect} from '../fixtures/base'

test('Abrir tools y validar titulo', async ({page}) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Practice Software Testing - Toolshop - v5.0');
    await page.pause();
});

test('Buscar un martillo', async ({page, carritoConMartillo}) => {
    await page.goto('/');
    await page.getByTestId('search-query').click();
    await page.getByTestId('search-query').fill('Hammer');
    await page.keyboard.press('Enter');
    await page.getByText('Claw Hammer with Shock Reduction Grip', {exact: true}).click();
    await page.locator("//*[@class='btn-success-btn']").click();
    await expect(page.getByTestId('cart-quantity')).toHaveText('1');
    await page.getByTestId('cart-quantity').click();
    await page.pause();
})