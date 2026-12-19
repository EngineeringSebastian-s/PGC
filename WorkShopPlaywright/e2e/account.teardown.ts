// Importa de fixtures/base: reutiliza el fixture de worker `sesion`, así que este test arranca con el login hecho.
import { test as teardown, expect } from "../fixtures/base";

/**
 * Proyecto "teardown": Playwright lo corre una sola vez, DESPUÉS de todos los tests de "chromium" (aunque alguno
 * falle). Elimina la cuenta y, con ella, sus cultivos: la siguiente ejecución vuelve a registrarla desde cero.
 * Con CONSERVAR_CUENTA=true se salta, para poder revisar la cuenta y el cultivo en la web.
 */
teardown.skip(
    process.env.CONSERVAR_CUENTA === "true",
    "CONSERVAR_CUENTA=true: la cuenta queda para revisarla en la web.",
);

teardown("eliminar la cuenta desde Perfil", async ({ page }) => {
    await page.goto("/app");
    await page
        .getByRole("link", {
            name: `${process.env.FIRSTNAME} ${process.env.LASTNAME}`,
        })
        .click();
    await expect(
        page.getByRole("heading", { level: 1, name: "Perfil" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Eliminar mi cuenta" }).click();
    const dialogo = page.getByRole("dialog", { name: "¿Eliminar tu cuenta?" });
    await expect(dialogo).toBeVisible();
    await dialogo.getByRole("button", { name: "Sí, eliminar todo" }).click();

    // SmartPot cierra la sesión y lo confirma en la pantalla de ingreso.
    await expect(page).toHaveURL(/\/login/);
    await expect(
        page.getByText("Tu cuenta y todos tus datos fueron eliminados."),
    ).toBeVisible();
    await page.waitForTimeout(2000); // pausa final para que el video muestre el resultado
});
