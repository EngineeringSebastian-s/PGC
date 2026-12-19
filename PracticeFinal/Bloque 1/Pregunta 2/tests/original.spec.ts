import { test as base, expect } from "@playwright/test";

type Fixtures = {
    user: { email: string; password: string };
    logger: void;
};

export const test = base.extend<Fixtures>({
    user: async ({}, use) => {
        console.log("A: creando usuario");
        await use({ email: "qa@tienda.com", password: "Clave123*" });
        console.log("B: limpiando usuario");
    },
    logger: [
        async ({ page }, use) => {
            console.log("C: inicio de test");
            await use();
            console.log("D: fin de test");
        },
        { auto: true },
    ],
});

test("ver catálogo", async ({ page }) => {
    console.log("E: test catálogo");
    await page.goto("/catalogo");
});

test("iniciar sesión", async ({ page, user }) => {
    console.log("F: test login");
    await page.goto("/login");
    await page.getByLabel("Correo").fill(user.email);
    await page.getByLabel("Contraseña").fill(user.password);
    await page.getByRole("button", { name: "Ingresar" }).click();
    await expect(page).toHaveURL(/\/inicio/);
});
