import { test, expect } from "../fixtures/base";

test.describe("HU-07 · CA-5, CA-6 y CA-7 Gestionar el carrito", () => {
    test("CP-06 El carrito muestra el precio de cada producto y el total", {
        tag: "@CA-5",
    }, async ({ carrito, carritoConPinzas, evidencia }) => {
        await expect
            .soft(carrito.precioDe("Combination Pliers"))
            .toHaveText("$14.15");
        await expect
            .soft(carrito.cantidadDe("Combination Pliers"))
            .toHaveValue("3");
        await expect
            .soft(carrito.totalDe("Combination Pliers"))
            .toHaveText("$42.45");
        await expect.soft(carrito.precioDe("Pliers")).toHaveText("$12.01");
        await expect.soft(carrito.totalDe("Pliers")).toHaveText("$12.01");
        await expect.soft(carrito.total).toHaveText("$54.46");
        await evidencia(
            "precios-y-totales",
            carrito.totalesPorLinea.or(carrito.total),
        );
    });

    test("CP-07 Eliminar un producto del carrito", { tag: "@CA-6" }, async ({
        carrito,
        carritoConPinzas,
        encabezado,
        evidencia,
    }) => {
        await carrito.eliminar("Pliers");

        await expect.soft(carrito.fila("Pliers")).toHaveCount(0);
        await expect.soft(carrito.productos).toHaveCount(1);
        await expect.soft(carrito.total).toHaveText("$42.45");
        await expect.soft(encabezado.contadorCarrito).toHaveText("3");
        await evidencia("producto-eliminado", carrito.fila("Pliers"));
    });

    test("CP-08 Cantidades fuera del límite en el producto y en el carrito", {
        tag: "@CA-7",
    }, async ({ listado, producto, carrito, evidencia }) => {
        await listado.abrir();
        await listado.abrirProducto("Pliers");

        await producto.agregarAlCarrito(100);
        expect
            .soft(await producto.textoDelAviso())
            .toBe("You can order at most 99 of this product.");
        await expect.soft(producto.cantidad).toHaveValue("99");
        await evidencia(
            "limite-en-el-producto",
            producto.cantidad.or(producto.avisos),
        );

        await carrito.abrir();
        await carrito.cambiarCantidad("Pliers", 100);
        await expect.soft(carrito.cantidadDe("Pliers")).toHaveValue("99");
        await evidencia("limite-en-el-carrito", carrito.cantidadDe("Pliers"));

        await carrito.cambiarCantidad("Pliers", 0);
        await expect.soft(carrito.cantidadDe("Pliers")).toHaveValue("1");
        await expect.soft(carrito.total).toHaveText("$12.01");
        await evidencia(
            "cantidad-cero-en-el-carrito",
            carrito.cantidadDe("Pliers").or(carrito.total),
        );
    });
});
