import type { Locator, Page } from "@playwright/test";

export class CarritoPage {
    readonly productos: Locator;
    readonly totalesPorLinea: Locator;
    readonly total: Locator;

    constructor(private readonly page: Page) {
        this.productos = page.getByTestId("product-title");
        this.totalesPorLinea = page.getByTestId("line-price");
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

    precioDe(producto: string) {
        return this.fila(producto).getByTestId("product-price");
    }

    totalDe(producto: string) {
        return this.fila(producto).getByTestId("line-price");
    }

    async cambiarCantidad(producto: string, cantidad: number) {
        await this.cantidadDe(producto).fill(String(cantidad));
        await this.cantidadDe(producto).press("Tab");
    }

    async eliminar(producto: string) {
        await this.fila(producto).locator("a.btn-danger").click();
    }
}
