import { test, expect } from "../fixtures/base";

test.describe("HU-07 · CA-7 Límite de cantidad por producto", () => {
    // CP-08: Cantidades fuera del límite en el producto y en el carrito.
    test("CP-08 Cantidades fuera del límite en el producto y en el carrito", {
        tag: "@CA-7",
    }, async ({ listado, producto, carrito }) => {
        await test.step("Precondición: abrir Pliers desde el listado", async () => {
            await listado.abrir();
            await listado.abrirProducto("Pliers");
        });

        await test.step("Paso 1: pedir 100 en la página del producto, que queda en 99 con aviso", async () => {
            await producto.agregarAlCarrito(100);
            expect
                .soft(await producto.textoDelAviso())
                .toBe("You can order at most 99 of this product.");
            await expect.soft(producto.cantidad).toHaveValue("99");
        });

        await test.step("Paso 2: escribir 100 en el carrito, que queda en 99", async () => {
            await carrito.abrir();
            await carrito.cambiarCantidad("Pliers", 100);
            await expect.soft(carrito.cantidadDe("Pliers")).toHaveValue("99");
        });

        await test.step("Paso 3: escribir 0 en el carrito, que vuelve a 1 con total de $12.01", async () => {
            await carrito.cambiarCantidad("Pliers", 0);
            await expect.soft(carrito.cantidadDe("Pliers")).toHaveValue("1");
            await expect.soft(carrito.total).toHaveText("$12.01");
        });
    });
});
