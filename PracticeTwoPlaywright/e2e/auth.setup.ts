import {test as setup, expect, Page} from "@playwright/test";

const authFile = 'e2e/auth.setup.ts';

setup('setup', async (page: Page) => {
    await page.goto('/');
    await page.getByPlaceholder('Username').fill(process.env.USER_NAME!);
    await page.waitForTimeout(2000);
    await page.getByPlaceholder('Password').fill(process.env.USER_PASS!);
    await page.waitForTimeout(2000);
    await page.getByRole('button', {name: 'Login'}).click();
    await expect(page.locator('[data-test="title"]')).toHaveText('Products');
    await page.pause();
})