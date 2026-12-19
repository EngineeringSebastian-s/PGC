import type { Locator, Page } from "@playwright/test";

export class ListadoPage {
    readonly nombres: Locator;

    constructor(private readonly page: Page) {
        this.nombres = page.getByTestId("product-name");
    }

    async abrir() {
        await this.page.goto("/");
        await this.nombres.first().waitFor();
    }

    async abrirProducto(nombre: string) {
        await this.page
            .getByRole("heading", { name: nombre, exact: true })
            .click();
    }
}
