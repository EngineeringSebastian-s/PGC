import type { Locator, Page } from "@playwright/test";

export class ProductoPage {
    readonly nombre: Locator;
    readonly cantidad: Locator;
    readonly aumentar: Locator;
    readonly disminuir: Locator;
    readonly agregar: Locator;
    readonly favoritos: Locator;
    readonly agotado: Locator;
    readonly avisos: Locator;
    readonly tituloRelacionados: Locator;

    constructor(page: Page) {
        this.nombre = page.getByTestId("product-name");
        this.cantidad = page.getByTestId("quantity");
        this.aumentar = page.getByTestId("increase-quantity");
        this.disminuir = page.getByTestId("decrease-quantity");
        this.agregar = page.getByTestId("add-to-cart");
        this.favoritos = page.getByTestId("add-to-favorites");
        this.agotado = page.getByTestId("out-of-stock");
        this.avisos = page.getByRole("alert");
        this.tituloRelacionados = page
            .getByRole("heading")
            .filter({ hasText: /products\s*$/ });
    }

    async aumentarCantidad(veces: number) {
        for (let i = 0; i < veces; i++) await this.aumentar.click();
    }

    async disminuirCantidad(veces: number) {
        for (let i = 0; i < veces; i++) await this.disminuir.click();
    }

    async agregarAlCarrito(cantidad?: number) {
        if (cantidad !== undefined) await this.cantidad.fill(String(cantidad));
        await this.agregar.click();
    }

    // Los avisos se cierran solos a los pocos segundos: el texto se lee apenas aparece.
    async textoDelAviso() {
        await this.avisos.first().waitFor();
        return this.avisos.first().innerText();
    }

    // Píxeles en que "Add to cart" tapa a "Add to favourites". En un grupo de botones comparten 1 px de borde.
    async superposicionDeBotones() {
        const agregar = await this.agregar.boundingBox();
        const favoritos = await this.favoritos.boundingBox();
        if (!agregar || !favoritos) return 0;
        const izquierda = Math.max(agregar.x, favoritos.x);
        const derecha = Math.min(
            agregar.x + agregar.width,
            favoritos.x + favoritos.width,
        );
        return Math.max(0, Math.round(derecha - izquierda));
    }
}
