import { test as base, expect } from "@playwright/test";

type MyFixtures = {
    // Deja el "Claw Hammer with Shock Reduction Grip" en el carrito antes de que arranque el test.
    carritoConMartillo: void;
};

export const test = base.extend<MyFixtures>({
    carritoConMartillo: async ({ page }, use) => {
        // Antes de use(): preparación. Corre antes del test, con la misma `page` que recibe el test.
        await page.goto("/");
        await page.getByTestId("search-query").click();
        await page.getByTestId("search-query").fill("Hammer");
        await page.keyboard.press("Enter");
        await page
            .getByText("Claw Hammer with Shock Reduction Grip", { exact: true })
            .click();
        await page.getByTestId("add-to-cart").click();
        await expect(page.getByTestId("cart-quantity")).toHaveText("1");

        // Sin use() el test nunca empieza: Playwright espera a que el fixture entregue el control.
        await use();

        // Después de use(): limpieza. No hace falta: cada test abre un contexto nuevo con el carrito vacío.
    },
});

export { expect };
