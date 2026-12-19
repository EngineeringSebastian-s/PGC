import { test, expect } from "../fixtures/base";

test.describe("HU-07 · CA-1 Ordenar y filtrar el listado por precio", () => {
    test("CP-01 Ordenar el listado por precio de menor a mayor", {
        tag: "@CA-1",
    }, async ({ listado, evidencia }) => {
        await listado.abrir();
        await listado.ordenarPor("Price (Low - High)");

        await expect.soft
            .poll(
                () => listado.ordenDePrecios(),
                "Los precios quedan de menor a mayor",
            )
            .toBe("ascendente");
        await evidencia("orden-por-precio", listado.precios);
    });

    test("CP-02 Filtrar el listado con un precio máximo de $20", {
        tag: "@CA-1",
    }, async ({ listado, evidencia }) => {
        await listado.abrir();
        await listado.limitarPrecioMaximo(20);
        await expect(listado.precioMaximo).toHaveAttribute(
            "aria-valuenow",
            "20",
        );

        await expect.soft
            .poll(() => listado.precioMasAlto(), "Ningún producto pasa de $20")
            .toBeLessThanOrEqual(20);
        await evidencia("filtro-precio-maximo", listado.precios);
    });
});
