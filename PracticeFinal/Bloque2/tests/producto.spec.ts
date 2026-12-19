import { test, expect } from "../fixtures/base";

test.describe("HU-07 · CA-2, CA-3 y CA-4 Agregar productos al carrito", () => {
    test("CP-03 Elegir la cantidad con los botones y agregar el producto", {
        tag: "@CA-2",
    }, async ({ listado, producto, encabezado, evidencia }) => {
        await listado.abrir();
        await listado.abrirProducto("Combination Pliers");
        await expect(producto.cantidad).toHaveValue("1");

        await producto.aumentarCantidad(2);
        await expect.soft(producto.cantidad).toHaveValue("3");
        await producto.disminuirCantidad(1);
        await expect.soft(producto.cantidad).toHaveValue("2");
        await evidencia("botones-de-cantidad", producto.cantidad);

        expect
            .soft(
                await producto.superposicionDeBotones(),
                "Add to cart no tapa a Add to favourites",
            )
            .toBeLessThanOrEqual(1);
        await evidencia(
            "botones-agregar-y-favoritos",
            producto.agregar.or(producto.favoritos),
        );

        await producto.agregarAlCarrito();
        await expect.soft(encabezado.contadorCarrito).toHaveText("2");
    });

    test("CP-04 Intentar agregar un producto agotado", {
        tag: "@CA-2",
    }, async ({ listado, producto, evidencia }) => {
        await listado.abrir();
        await listado.abrirProducto("Long Nose Pliers");

        await expect.soft(producto.agotado).toHaveText("Out of stock");
        await expect.soft(producto.agregar).toBeDisabled();
        await expect.soft(producto.cantidad).toBeDisabled();
        await evidencia(
            "producto-agotado",
            producto.agregar.or(producto.agotado),
        );
    });

    test("CP-05 Confirmación y contador del carrito al agregar", {
        tag: ["@CA-3", "@CA-4"],
    }, async ({ listado, producto, encabezado, evidencia }) => {
        await listado.abrir();
        await listado.abrirProducto("Combination Pliers");

        await producto.agregarAlCarrito(2);
        expect
            .soft(await producto.textoDelAviso())
            .toBe("Product added to shopping cart.");
        await evidencia("aviso-al-agregar", producto.avisos);
        await expect.soft(encabezado.contadorCarrito).toHaveText("2");

        await producto.agregarAlCarrito(3);
        await expect.soft(encabezado.contadorCarrito).toHaveText("5");
        await evidencia(
            "contador-al-repetir-producto",
            encabezado.contadorCarrito,
        );
    });
});
