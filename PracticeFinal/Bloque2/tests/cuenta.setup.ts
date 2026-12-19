// Importa de @playwright/test y no de fixtures/base: el fixture de sesión necesita que la cuenta ya exista.
import { test as setup, expect } from "@playwright/test";
import { usuarioDelEnv } from "../fixtures/usuario";
import { LoginPage } from "../pages/LoginPage";
import { RegistroPage } from "../pages/RegistroPage";

setup(
    "Dejar lista la cuenta del .env en la versión de BASE_URL",
    async ({ page }) => {
        const usuario = usuarioDelEnv();
        const login = new LoginPage(page);
        const registro = new RegistroPage(page);

        await login.abrir();
        await login.iniciarSesion(usuario.correo, usuario.clave);
        const error = page.getByTestId("login-error");
        await expect(login.tituloCuenta.or(error)).toBeVisible();

        if (await login.tituloCuenta.isVisible()) {
            setup
                .info()
                .annotations.push({
                    type: "cuenta",
                    description:
                        "La cuenta ya existía: no se registró de nuevo.",
                });
            return;
        }

        await login.registrarse.click();
        await registro.crearCuenta(usuario);
        await expect(
            login.ingresar.or(registro.correoYaRegistrado),
        ).toBeVisible();
        await login.iniciarSesion(usuario.correo, usuario.clave);
        await expect(login.tituloCuenta).toHaveText("My account");
        setup
            .info()
            .annotations.push({
                type: "cuenta",
                description: "Cuenta creada con los datos del .env.",
            });
    },
);
