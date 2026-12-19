import { test, expect } from "../fixtures/base";

test.describe("HU-07 · CA-3 y CA-4 Agregar productos al carrito", () => {
    // CP-05: Confirmación y contador del carrito al agregar.
    test("CP-05 Confirmación y contador del carrito al agregar", {
        tag: ["@CA-3", "@CA-4"],
    }, async ({ listado, producto, encabezado }) => {
        await test.step("Precondición: abrir Combination Pliers desde el listado", async () => {
            await listado.abrir();
            await listado.abrirProducto("Combination Pliers");
        });

        await test.step("Pasos 1 y 2: agregar 2 unidades, ver la confirmación y el ícono en 2", async () => {
            await producto.agregarAlCarrito(2);
            expect
                .soft(await producto.textoDelAviso())
                .toBe("Product added to shopping cart.");
            await expect.soft(encabezado.contadorCarrito).toHaveText("2");
        });

        await test.step("Pasos 3 y 4: agregar 3 unidades más y ver el ícono en 5", async () => {
            await producto.agregarAlCarrito(3);
            await expect.soft(encabezado.contadorCarrito).toHaveText("5");
        });
    });
});
