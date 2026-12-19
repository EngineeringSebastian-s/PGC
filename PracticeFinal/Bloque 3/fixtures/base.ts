import { test as base, expect } from "@playwright/test";
import { CarritoPage } from "../pages/CarritoPage";
import { Encabezado } from "../pages/Encabezado";
import { ListadoPage } from "../pages/ListadoPage";
import { LoginPage } from "../pages/LoginPage";
import { ProductoPage } from "../pages/ProductoPage";
import { type Usuario, usuarioDelEnv } from "./usuario";

type MyFixtures = {
    usuario: Usuario;
    sesion: void;
    encabezado: Encabezado;
    listado: ListadoPage;
    producto: ProductoPage;
    carrito: CarritoPage;
};

export const test = base.extend<MyFixtures>({
    // Cliente de prueba con los datos del .env.
    usuario: async ({}, use) => {
        await use(usuarioDelEnv());
    },

    // Con auto: true corre antes de cada test aunque el test no lo pida, así que todos empiezan con el cliente
    // autenticado y en "My account".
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
});

export { expect };
