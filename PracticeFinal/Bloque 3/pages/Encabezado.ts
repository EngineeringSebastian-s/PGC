import type { Locator, Page } from "@playwright/test";

export class Encabezado {
    readonly contadorCarrito: Locator;

    constructor(page: Page) {
        this.contadorCarrito = page.getByTestId("cart-quantity");
    }
}
