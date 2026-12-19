// Importa de @playwright/test y no de fixtures/base: este setup es el que crea la sesión, todavía no hay nada que reutilizar.
import { test as setup, expect } from "@playwright/test";
import path from "path";

// Donde queda guardada la sesión (cookies y localStorage). Es la misma ruta que usa storageState en
// playwright.config.ts y la carpeta está en .gitignore: nunca se sube a git.
const authFile = path.join(__dirname, "..", "playwright", ".auth", "user.json");

setup("Iniciar sesion y guardar la sesion", async ({ page }) => {
    for (const variable of ["BASE_URL", "USER_NAME", "USER_PASS"]) {
        if (!process.env[variable]) {
            throw new Error(
                `Falta ${variable} en el .env: copia .env.example a .env y llénalo.`,
            );
        }
    }

    await page.goto("/");
    await page.getByPlaceholder("Username").fill(process.env.USER_NAME!);
    await page.getByPlaceholder("Password").fill(process.env.USER_PASS!);
    await page.getByRole("button", { name: "Login" }).click();
    await expect(page.locator('[data-test="title"]')).toHaveText("Products");

    await page.context().storageState({ path: authFile });
});
