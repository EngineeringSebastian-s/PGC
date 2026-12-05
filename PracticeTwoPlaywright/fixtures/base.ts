import {test as base, expect} from '@playwright/test'

type MyFixtures = {
    carritoConMartillo: void;
    carritoConMartilloVacio: void;
}

export const test = base.extend <MyFixtures>({

    carritoConMartillo: async ({ page} , use) => {
        await page.goto('/');
        await page.getByTestId('search-query').click();
        await page.getByTestId('search-query').fill('Hammer');
        await page.keyboard.press('Enter');
        await page.getByText('Claw Hammer with Shock Reduction Grip', {exact: true}).click();
        await page.locator("//*[@class='btn-success-btn']").click();

        await expect(page.getByTestId('cart-quantity')).toHaveText('1');
        await page.getByTestId('cart-quantity').click();
        await page.pause();
    }
});

export {expect};