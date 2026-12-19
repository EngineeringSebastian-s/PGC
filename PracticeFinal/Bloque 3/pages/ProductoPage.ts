import type { Locator, Page } from "@playwright/test";

export class ProductoPage {
    readonly cantidad: Locator;
    readonly agregar: Locator;
    readonly avisos: Locator;

    constructor(page: Page) {
        this.cantidad = page.getByTestId("quantity");
        this.agregar = page.getByTestId("add-to-cart");
        this.avisos = page.getByRole("alert");
    }

    async agregarAlCarrito(cantidad: number) {
        await this.cantidad.fill(String(cantidad));
        await this.agregar.click();
    }

    // Los avisos se cierran solos a los pocos segundos: el texto se lee apenas aparece.
    async textoDelAviso() {
        await this.avisos.first().waitFor();
        return this.avisos.first().innerText();
    }
}
