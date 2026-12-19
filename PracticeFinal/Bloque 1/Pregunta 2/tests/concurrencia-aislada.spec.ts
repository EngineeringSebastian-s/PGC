// Mismo escenario X/Y de concurrencia-original.spec.ts, con el fixture corregido.
import { test, expect } from "../fixtures/user-aislado";

const NUEVA = "NuevaClave456*";

test("Test X: cambia la contraseña", async ({ request, user }, testInfo) => {
    const res = await request.post(
        `/api/users/${encodeURIComponent(user.email)}/password`,
        {
            data: { password: NUEVA },
        },
    );
    expect(res.ok()).toBeTruthy();
    console.log(
        `X (worker ${testInfo.workerIndex}): cambié la contraseña de ${user.email}`,
    );
    // X sigue vivo para que Y alcance a ver el cambio antes de que la limpieza borre el usuario.
    await new Promise((resolve) => setTimeout(resolve, 4000));
});

test("Test Y: inicia sesión", async ({ page, request, user }, testInfo) => {
    // Espera a que alguna cuenta (la de X) ya tenga la contraseña nueva.
    await expect
        .poll(
            async () =>
                Object.values(await (await request.get("/api/state")).json()),
            {
                intervals: [100],
            },
        )
        .toContain(NUEVA);
    console.log(
        `Y (worker ${testInfo.workerIndex}): intento login con ${user.email}`,
    );
    await page.goto("/login");
    await page.getByLabel("Correo").fill(user.email);
    await page.getByLabel("Contraseña").fill(user.password);
    await page.getByRole("button", { name: "Ingresar" }).click();
    await expect(page).toHaveURL(/\/inicio/);
});
