import { test as base, expect } from "@playwright/test";

type MyFixtures = {
    // Deja la "Sauce Labs Backpack" en el carrito antes de que arranque el test.
    carritoConMochila: void;
};

export const test = base.extend<MyFixtures>({
    carritoConMochila: async ({ page }, use) => {
        // No hace login: la página ya trae la sesión de auth.setup.ts (storageState del proyecto chromium).
        await page.goto("/inventory.html");
        await page.getByTestId("add-to-cart-sauce-labs-backpack").click();
        await expect(page.getByTestId("shopping-cart-badge")).toHaveText("1");

        await use();

        // Después de use(): limpieza. No hace falta: cada test abre un contexto nuevo y el carrito de SauceDemo
        // vive en el localStorage de ese contexto.
    },
});

export { expect };
