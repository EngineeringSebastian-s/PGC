import type { Locator, Page } from "@playwright/test";

export class CarritoPage {
    readonly total: Locator;

    constructor(private readonly page: Page) {
        this.total = page.getByTestId("cart-total");
    }

    async abrir() {
        await this.page.getByTestId("nav-cart").click();
        await this.total.waitFor();
    }

    fila(producto: string) {
        return this.page
            .getByRole("row")
            .filter({ has: this.page.getByText(producto, { exact: true }) });
    }

    cantidadDe(producto: string) {
        return this.fila(producto).getByTestId("product-quantity");
    }

    // El carrito actualiza la cantidad cuando el campo pierde el foco.
    async cambiarCantidad(producto: string, cantidad: number) {
        await this.cantidadDe(producto).fill(String(cantidad));
        await this.cantidadDe(producto).press("Tab");
    }
}
