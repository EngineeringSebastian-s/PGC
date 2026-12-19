import type { Locator, Page } from "@playwright/test";
import type { Usuario } from "../fixtures/usuario";

export class RegistroPage {
    readonly nombre: Locator;
    readonly apellido: Locator;
    readonly nacimiento: Locator;
    readonly pais: Locator;
    readonly codigoPostal: Locator;
    readonly calle: Locator;
    readonly numeroDeCasa: Locator;
    readonly ciudad: Locator;
    readonly departamento: Locator;
    readonly telefono: Locator;
    readonly correo: Locator;
    readonly clave: Locator;
    readonly registrar: Locator;
    readonly correoYaRegistrado: Locator;

    constructor(page: Page) {
        this.nombre = page.getByTestId("first-name");
        this.apellido = page.getByTestId("last-name");
        this.nacimiento = page.getByTestId("dob");
        this.pais = page.getByTestId("country");
        this.codigoPostal = page.getByTestId("postal_code");
        this.calle = page.getByTestId("street");
        this.numeroDeCasa = page.getByTestId("house_number");
        this.ciudad = page.getByTestId("city");
        this.departamento = page.getByTestId("state");
        this.telefono = page.getByTestId("phone");
        this.correo = page.getByTestId("email");
        this.clave = page.getByTestId("password");
        this.registrar = page.getByTestId("register-submit");
        this.correoYaRegistrado = page.getByText(
            "A customer with this email address already exists.",
        );
    }

    async crearCuenta(usuario: Usuario) {
        await this.nombre.fill(usuario.nombre);
        await this.apellido.fill(usuario.apellido);
        await this.nacimiento.fill("2000-01-15");
        await this.pais.selectOption({ label: "Colombia" });
        await this.codigoPostal.fill("050021");
        await this.calle.fill("Calle 50");
        await this.numeroDeCasa.fill("40");
        await this.ciudad.fill("Medellin");
        await this.departamento.fill("Antioquia");
        await this.telefono.fill("3000000000");
        await this.correo.fill(usuario.correo);
        await this.clave.fill(usuario.clave);
        await this.registrar.click();
    }
}
