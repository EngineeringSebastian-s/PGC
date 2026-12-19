import type { Locator, Page } from "@playwright/test";
import type { Usuario } from "../fixtures/usuario";

export class RegistroPage {
    readonly pais: Locator;
    readonly codigoPostal: Locator;
    readonly calle: Locator;
    readonly numeroDeCasa: Locator;
    readonly registrar: Locator;
    readonly correoYaRegistrado: Locator;

    constructor(private readonly page: Page) {
        this.pais = page.getByTestId("country");
        this.codigoPostal = page
            .getByTestId("postal_code")
            .or(page.getByTestId("postcode"));
        this.calle = page.getByTestId("street").or(page.getByTestId("address"));
        this.numeroDeCasa = page.getByTestId("house_number");
        this.registrar = page.getByTestId("register-submit");
        this.correoYaRegistrado = page.getByText(
            "A customer with this email address already exists.",
        );
    }

    async crearCuenta(usuario: Usuario) {
        await this.page.getByTestId("first-name").fill(usuario.nombre);
        await this.page.getByTestId("last-name").fill(usuario.apellido);
        await this.page.getByTestId("dob").fill("2000-01-15");
        await this.pais.selectOption({ label: "Colombia" });
        // La versión con errores solo toma el país cuando el campo pierde el foco.
        await this.pais.press("Tab");
        await this.codigoPostal.fill("050021");
        await this.calle.fill("Calle 50");
        // La versión normal pide el número de casa aparte; la versión con errores no tiene ese campo.
        if (await this.numeroDeCasa.count()) await this.numeroDeCasa.fill("40");
        await this.page.getByTestId("city").fill("Medellin");
        await this.page.getByTestId("state").fill("Antioquia");
        await this.page.getByTestId("phone").fill("3000000000");
        await this.page.getByTestId("email").fill(usuario.correo);
        await this.page.getByTestId("password").fill(usuario.clave);
        await this.registrar.click();
    }
}
