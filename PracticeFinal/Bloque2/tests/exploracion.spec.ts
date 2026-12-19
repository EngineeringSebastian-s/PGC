import { test, expect } from "../fixtures/base";

// Hallazgos de la sesión exploratoria fuera de la HU-07 que vale la pena repetir en cada ejecución.
test.describe("Exploración · fuera de la HU-07", () => {
    test("EXP-01 Los textos del listado y del producto están bien escritos", {
        tag: "@exploratoria",
    }, async ({ listado, producto, encabezado, evidencia }) => {
        await listado.abrir();
        await expect.soft(listado.tituloOrden).toHaveText(/\bSort\s*$/);
        await expect.soft(listado.buscar).toHaveText("Search");
        await expect.soft(encabezado.contacto).toHaveText("Contact");
        await evidencia(
            "textos-del-listado",
            listado.tituloOrden.or(listado.buscar).or(encabezado.contacto),
        );

        await listado.abrirProducto("Combination Pliers");
        await expect
            .soft(producto.tituloRelacionados)
            .toHaveText("Related products");
        await evidencia(
            "texto-productos-relacionados",
            producto.tituloRelacionados,
        );
    });

    test("EXP-02 El enlace Home lleva al listado de productos", {
        tag: "@exploratoria",
    }, async ({ page, encabezado, listado, evidencia }) => {
        await encabezado.inicio.click();

        await expect.soft(page).not.toHaveURL(/contact/);
        await expect.soft(listado.nombres.first()).toBeVisible();
        await evidencia("enlace-home", encabezado.inicio);
    });

    test("EXP-03 El menú del usuario muestra el nombre del cliente", {
        tag: "@exploratoria",
    }, async ({ encabezado, usuario, evidencia }) => {
        await expect
            .soft(encabezado.menuUsuario)
            .toHaveText(`${usuario.nombre} ${usuario.apellido}`);
        await evidencia("menu-de-usuario", encabezado.menuUsuario);
    });
});
