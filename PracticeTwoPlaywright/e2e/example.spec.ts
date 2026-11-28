import {test, expect} from '@playwright/test';

test('Iniciar Sesion', async ({page}) => {
    await page.goto('/');
    await page.getByPlaceholder('Username').fill(process.env.USER_NAME!);
    await page.getByPlaceholder('Password').fill(process.env.USER_PASS!);
    await page.getByRole('button', {name: 'Login'}).click();
    await expect(page.locator('[data-test="title"]')).toHaveText('Products');
});