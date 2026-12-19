import type { Locator, Page } from "@playwright/test";

export class LoginPage {
    readonly correo: Locator;
    readonly clave: Locator;
    readonly ingresar: Locator;
    readonly error: Locator;
    readonly tituloCuenta: Locator;
    readonly registrarse: Locator;

    constructor(private readonly page: Page) {
        this.correo = page.getByTestId("email");
        this.clave = page.getByTestId("password");
        this.ingresar = page.getByTestId("login-submit");
        this.error = page.getByTestId("login-error");
        this.tituloCuenta = page.getByTestId("page-title");
        this.registrarse = page.getByTestId("register-link");
    }

    async abrir() {
        await this.page.goto("/");
        await this.page.getByTestId("nav-sign-in").click();
    }

    async iniciarSesion(correo: string, clave: string) {
        await this.correo.fill(correo);
        await this.clave.fill(clave);
        await this.ingresar.click();
    }
}
