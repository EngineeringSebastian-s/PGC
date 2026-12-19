// 2.4: el fixture `user` del examen (credenciales fijas) bajo ejecución paralela.
import { test as base, expect } from "@playwright/test";

type Fixtures = { user: { email: string; password: string } };

const test = base.extend<Fixtures>({
    user: async ({}, use) => {
        console.log("A: creando usuario");
        await use({ email: "qa@tienda.com", password: "Clave123*" });
        console.log("B: limpiando usuario");
    },
});

// SIN_SINCRONIZAR=1 quita la espera de Y, para ver qué pasa cuando manda el azar.
const sincronizar = process.env.SIN_SINCRONIZAR !== "1";

test("Test X: cambia la contraseña", async ({ request, user }, testInfo) => {
    const res = await request.post(
        `/api/users/${encodeURIComponent(user.email)}/password`,
        {
            data: { password: "NuevaClave456*" },
        },
    );
    expect(res.ok()).toBeTruthy();
    console.log(
        `X (worker ${testInfo.workerIndex}): cambié la contraseña de ${user.email}`,
    );
});

test("Test Y: inicia sesión", async ({ page, request, user }, testInfo) => {
    if (sincronizar) {
        // Espera a que el servidor confirme que X ya cambió la contraseña.
        await expect
            .poll(
                async () =>
                    (await (await request.get("/api/state")).json())[
                        user.email
                    ],
            )
            .not.toBe(user.password);
    }
    console.log(
        `Y (worker ${testInfo.workerIndex}): intento login con ${user.password}`,
    );
    await page.goto("/login");
    await page.getByLabel("Correo").fill(user.email);
    await page.getByLabel("Contraseña").fill(user.password);
    await page.getByRole("button", { name: "Ingresar" }).click();
    await expect(page).toHaveURL(/\/inicio/);
});
