import type { Locator, Page } from "@playwright/test";

export class Encabezado {
    readonly inicio: Locator;
    readonly contacto: Locator;
    readonly menuUsuario: Locator;
    readonly contadorCarrito: Locator;
    readonly carrito: Locator;

    constructor(page: Page) {
        this.inicio = page.getByTestId("nav-home");
        this.contacto = page.getByTestId("nav-contact");
        this.menuUsuario = page
            .getByTestId("nav-menu")
            .or(page.getByTestId("nav-user-menu"));
        this.contadorCarrito = page.getByTestId("cart-quantity");
        this.carrito = page.getByTestId("nav-cart");
    }
}
