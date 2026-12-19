import { test, expect } from "@playwright/test";

// Este archivo prueba el formulario de login, así que arranca SIN la sesión que guardó auth.setup.ts.
// Para verlo paso a paso: npm run test:debug (o npm run test:ui).
test.use({ storageState: { cookies: [], origins: [] } });

test("Iniciar Sesion", async ({ page }) => {
    await page.goto("/");
    await page.getByPlaceholder("Username").fill(process.env.USER_NAME!);
    await page.getByPlaceholder("Password").fill(process.env.USER_PASS!);
    await page.getByRole("button", { name: "Login" }).click();
    await expect(page.locator('[data-test="title"]')).toHaveText("Products");
});
