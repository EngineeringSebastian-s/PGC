import {
    test as base,
    expect,
    type Locator,
    type TestInfo,
} from "@playwright/test";
import path from "node:path";
import { CarritoPage } from "../pages/CarritoPage";
import { Encabezado } from "../pages/Encabezado";
import { ListadoPage } from "../pages/ListadoPage";
import { LoginPage } from "../pages/LoginPage";
import { ProductoPage } from "../pages/ProductoPage";
import { type Usuario, usuarioDelEnv } from "./usuario";

type Evidencia = (nombre: string, resaltar?: Locator) => Promise<void>;

type MyFixtures = {
    usuario: Usuario;
    sesion: void;
    encabezado: Encabezado;
    listado: ListadoPage;
    producto: ProductoPage;
    carrito: CarritoPage;
    carritoConPinzas: void;
    evidencia: Evidencia;
    grabacion: void;
};

// evidencias/con-errores o evidencias/normal, según la versión de Toolshop que esté en BASE_URL.
function carpetaDeEvidencias(baseURL?: string) {
    const entorno = baseURL?.includes("with-bugs") ? "con-errores" : "normal";
    return path.join(__dirname, "..", "evidencias", entorno);
}

function idDelCaso(testInfo: TestInfo) {
    return testInfo.title.match(/^(CP|EXP)-\d+/)?.[0] ?? "sin-id";
}

export const test = base.extend<MyFixtures>({
    usuario: async ({}, use) => {
        await use(usuarioDelEnv());
    },

    // Cada test arranca con el cliente autenticado. Va por test y no con storageState porque la versión con
    // errores guarda el token en sessionStorage, y storageState no lo conserva.
    sesion: [
        async ({ page, usuario }, use) => {
            const login = new LoginPage(page);
            await login.abrir();
            await login.iniciarSesion(usuario.correo, usuario.clave);
            await expect(login.tituloCuenta).toHaveText("My account");
            await use();
        },
        { auto: true },
    ],

    encabezado: async ({ page }, use) => {
        await use(new Encabezado(page));
    },

    listado: async ({ page }, use) => {
        await use(new ListadoPage(page));
    },

    producto: async ({ page }, use) => {
        await use(new ProductoPage(page));
    },

    carrito: async ({ page }, use) => {
        await use(new CarritoPage(page));
    },

    // Deja 3 "Combination Pliers" ($14.15) y 1 "Pliers" ($12.01) en el carrito y lo abre.
    carritoConPinzas: async (
        { listado, producto, encabezado, carrito },
        use,
    ) => {
        await listado.abrir();
        await listado.abrirProducto("Combination Pliers");
        await producto.agregarAlCarrito(3);
        await expect(encabezado.contadorCarrito).toHaveText("3");
        await listado.abrir();
        await listado.abrirProducto("Pliers");
        await producto.agregarAlCarrito(1);
        await expect(encabezado.contadorCarrito).toHaveText("4");
        await carrito.abrir();
        await use();
    },

    // Captura con nombre para el reporte de errores: queda en evidencias/ y adjunta en el reporte HTML.
    evidencia: async ({ page, baseURL }, use, testInfo) => {
        await use(async (nombre, resaltar) => {
            const archivo = path.join(
                carpetaDeEvidencias(baseURL),
                `${idDelCaso(testInfo)}_${nombre}.jpg`,
            );
            await resaltar?.evaluateAll((elementos) => {
                for (const e of elementos)
                    (e as HTMLElement).style.outline = "4px solid #dc2626";
            });
            await page.screenshot({ path: archivo, type: "jpeg", quality: 80 });
            await resaltar?.evaluateAll((elementos) => {
                for (const e of elementos)
                    (e as HTMLElement).style.outline = "";
            });
            await testInfo.attach(nombre, {
                path: archivo,
                contentType: "image/jpeg",
            });
        });
    },

    // Al terminar cada test copia el video completo junto a las capturas. La página se cierra primero porque el
    // video solo queda listo cuando se cierra.
    grabacion: [
        async ({ page, baseURL }, use, testInfo) => {
            await use();
            const video = page.video();
            await page.close();
            await video?.saveAs(
                path.join(
                    carpetaDeEvidencias(baseURL),
                    "videos",
                    `${idDelCaso(testInfo)}.webm`,
                ),
            );
        },
        { auto: true },
    ],
});

export { expect };
