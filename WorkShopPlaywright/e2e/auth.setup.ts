// Importa de @playwright/test y no de fixtures/base: aquí todavía no hay sesión que reutilizar.
import { test as setup, expect } from "@playwright/test";

/**
 * Proyecto "setup": Playwright lo corre una sola vez por ejecución, antes de cualquier worker de "chromium".
 * Registra la cuenta del .env. Si ya se registró en una ejecución anterior, SmartPot responde
 * "Ya existe una cuenta con este correo" y no se crea otra: la cuenta queda registrada una sola vez.
 */
setup("registrar la cuenta del .env una sola vez", async ({ page }) => {
    await page.goto("/register");
    await expect(
        page.getByRole("heading", { name: "Crea tu cuenta" }),
    ).toBeVisible();

    await page
        .getByLabel("Nombre", { exact: true })
        .fill(process.env.FIRSTNAME!);
    await page
        .getByLabel("Apellido", { exact: true })
        .fill(process.env.LASTNAME!);
    await page.getByLabel("Correo", { exact: true }).fill(process.env.MAIL!);
    await page
        .getByLabel("Contraseña", { exact: true })
        .fill(process.env.PASSWORD!);
    await page.getByRole("button", { name: "Crear cuenta" }).click();

    // Una de dos: SmartPot entra a la aplicación (cuenta nueva) o avisa que el correo ya está registrado.
    const cuentaNueva = page.getByRole("link", {
        name: "Cultivos",
        exact: true,
    });
    const cuentaExistente = page.getByText(
        "Ya existe una cuenta con este correo",
    );
    await expect(cuentaNueva.or(cuentaExistente)).toBeVisible();

    if (await cuentaExistente.isVisible()) {
        setup.info().annotations.push({
            type: "registro",
            description: "La cuenta ya existía: no se registró de nuevo.",
        });
    } else {
        await expect(page).toHaveURL(/\/app/);
        setup
            .info()
            .annotations.push({
                type: "registro",
                description: "Cuenta creada con los datos del .env.",
            });
    }
    await page.waitForTimeout(2000); // pausa final para que el video muestre el resultado
});
