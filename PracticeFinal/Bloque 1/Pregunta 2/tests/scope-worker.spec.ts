// Opcional: límite de `scope: 'worker'`. Se espera que el test 2 FALLE.
import { test as base, expect } from "@playwright/test";

type User = { email: string; password: string };

const test = base.extend<{}, { user: User }>({
    user: [
        async ({ playwright }, use, workerInfo) => {
            const api = await playwright.request.newContext({
                baseURL: workerInfo.project.use.baseURL,
            });
            const email = `qa+w${workerInfo.workerIndex}-${Date.now()}@tienda.com`;
            const password = "Clave123*";

            console.log(`A: creando usuario del worker ${email}`);
            await api.post("/api/users", { data: { email, password } });

            await use({ email, password });

            console.log(`B: limpiando usuario del worker ${email}`);
            await api.delete(`/api/users/${encodeURIComponent(email)}`);
            await api.dispose();
        },
        { scope: "worker" },
    ],
});

// En orden y dentro del mismo worker.
test.describe.configure({ mode: "default" });

test("1: cambia la contraseña", async ({ request, user }, testInfo) => {
    const res = await request.post(
        `/api/users/${encodeURIComponent(user.email)}/password`,
        {
            data: { password: "NuevaClave456*" },
        },
    );
    expect(res.ok()).toBeTruthy();
    console.log(
        `test 1 (worker ${testInfo.workerIndex}): cambié la contraseña de ${user.email}`,
    );
});

test("2: inicia sesión después", async ({ page, user }, testInfo) => {
    console.log(
        `test 2 (worker ${testInfo.workerIndex}): intento login con ${user.email}`,
    );
    await page.goto("/login");
    await page.getByLabel("Correo").fill(user.email);
    await page.getByLabel("Contraseña").fill(user.password);
    await page.getByRole("button", { name: "Ingresar" }).click();
    await expect(page).toHaveURL(/\/inicio/);
});
