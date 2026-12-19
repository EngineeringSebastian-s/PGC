import { test, expect } from "../fixtures/base";

// Estos tests arrancan con la sesión que guardó auth.setup.ts: ninguno pasa por el formulario de login.

test("Entrar al inventario con la sesion guardada", async ({ page }) => {
    await page.goto("/inventory.html");
    await expect(page.getByTestId("title")).toHaveText("Products");
});

test("Agregar la mochila al carrito", async ({ page, carritoConMochila }) => {
    // El fixture ya agregó la mochila: el test solo abre el carrito y verifica.
    await page.getByTestId("shopping-cart-link").click();
    await expect(page.getByTestId("title")).toHaveText("Your Cart");
    await expect(page.getByTestId("inventory-item-name")).toHaveText(
        "Sauce Labs Backpack",
    );
});
