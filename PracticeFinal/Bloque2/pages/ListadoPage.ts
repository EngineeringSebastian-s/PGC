import type { Locator, Page } from "@playwright/test";

export type Orden = "ascendente" | "descendente" | "sin orden";

export class ListadoPage {
    readonly orden: Locator;
    readonly tituloOrden: Locator;
    readonly buscar: Locator;
    readonly precioMaximo: Locator;
    readonly nombres: Locator;
    readonly precios: Locator;

    constructor(private readonly page: Page) {
        this.orden = page.getByTestId("sort");
        this.tituloOrden = page.getByRole("heading", { level: 4 }).first();
        this.buscar = page.getByTestId("search-submit");
        this.precioMaximo = page.getByRole("slider", {
            name: "ngx-slider-max",
        });
        this.nombres = page.getByTestId("product-name");
        this.precios = page.getByTestId("product-price");
    }

    async abrir() {
        await this.page.goto("/");
        await this.nombres.first().waitFor();
    }

    async ordenarPor(opcion: string) {
        await this.orden.selectOption({ label: opcion });
    }

    async limitarPrecioMaximo(valor: number) {
        await this.precioMaximo.focus();
        while ((await this.valorDelPrecioMaximo()) - valor >= 20) {
            await this.precioMaximo.press("PageDown");
        }
        while ((await this.valorDelPrecioMaximo()) > valor) {
            await this.precioMaximo.press("ArrowLeft");
        }
    }

    async abrirProducto(nombre: string) {
        await this.page
            .getByRole("heading", { name: nombre, exact: true })
            .click();
    }

    async valoresDePrecio() {
        return (await this.precios.allInnerTexts()).map((texto) =>
            Number(texto.replace(/[$,]/g, "")),
        );
    }

    async ordenDePrecios(): Promise<Orden> {
        const valores = await this.valoresDePrecio();
        if (valores.length < 2) return "sin orden";
        if (valores.every((valor, i) => i === 0 || valores[i - 1] <= valor))
            return "ascendente";
        if (valores.every((valor, i) => i === 0 || valores[i - 1] >= valor))
            return "descendente";
        return "sin orden";
    }

    async precioMasAlto() {
        return Math.max(...(await this.valoresDePrecio()));
    }

    private async valorDelPrecioMaximo() {
        return Number(await this.precioMaximo.getAttribute("aria-valuenow"));
    }
}
