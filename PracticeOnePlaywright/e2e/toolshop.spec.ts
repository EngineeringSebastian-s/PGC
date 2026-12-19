import { test, expect } from "../fixtures/base";

// Práctica 1: Toolshop sin login. Para ver los tests paso a paso: npm run test:debug (o npm run test:ui).

test("Abrir tools y validar titulo", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(
        "Practice Software Testing - Toolshop - v5.0",
    );
});

test("Buscar un martillo", async ({ page, carritoConMartillo }) => {
    // El fixture ya buscó el martillo y lo agregó al carrito: el test solo abre el carrito y verifica.
    await page.getByTestId("cart-quantity").click();
    await expect(page).toHaveURL(/\/checkout/);
    await expect(page.getByTestId("product-title")).toHaveText(
        "Claw Hammer with Shock Reduction Grip",
    );
});
