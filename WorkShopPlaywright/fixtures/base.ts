import { test as base, expect } from "@playwright/test";
import path from "path";

type CultivoVirtual = {
    nombre: string;
    url: string;
};

/**
 * Fixtures de worker: se preparan UNA vez por worker y todos los tests que corre ese worker los comparten.
 * No pueden usar `page` (es de cada test), por eso abren su propia página con `browser.newPage()`.
 */
type MyWorkerFixtures = {
    sesion: string;
    cultivoVirtual: CultivoVirtual;
};

export const test = base.extend<{}, MyWorkerFixtures>({
    // 1. Login con la cuenta del .env, una vez por worker. Guarda las cookies de la sesión en .auth/worker-N.json
    sesion: [
        async ({ browser }, use, workerInfo) => {
            const archivo = path.join(
                __dirname,
                "..",
                ".auth",
                `worker-${workerInfo.parallelIndex}.json`,
            );
            // browser.newPage() no hereda el video de la config: se graba aparte en test-results/fixture-sesion/
            const page = await browser.newPage({
                baseURL: workerInfo.project.use.baseURL,
                recordVideo: {
                    dir: path.join(
                        workerInfo.project.outputDir,
                        "fixture-sesion",
                    ),
                },
            });

            await page.goto("/login");
            await expect(
                page.getByRole("heading", { name: "Ingresa a SmartPot" }),
            ).toBeVisible();
            await page
                .getByLabel("Correo", { exact: true })
                .fill(process.env.MAIL!);
            await page
                .getByLabel("Contraseña", { exact: true })
                .fill(process.env.PASSWORD!);
            await page.getByRole("button", { name: "Ingresar" }).click();
            await expect(
                page.getByRole("link", { name: "Cultivos", exact: true }),
            ).toBeVisible();

            await page.context().storageState({ path: archivo });
            await page.close();
            await use(archivo);
        },
        { scope: "worker", timeout: 120_000 },
    ],

    // 2. storageState ya es un fixture de Playwright: se sobreescribe para que cada test arranque con la sesión del worker.
    storageState: async ({ sesion }, use) => {
        await use(sesion);
    },

    // 3. Cultivo virtual de fresas, creado una vez por worker desde la sección Cultivos.
    cultivoVirtual: [
        async ({ browser, sesion }, use, workerInfo) => {
            const nombre = `Fresas Workshop ${Date.now()}`;
            // Video de la creación del cultivo en test-results/fixture-cultivo-virtual/
            const page = await browser.newPage({
                baseURL: workerInfo.project.use.baseURL,
                storageState: sesion,
                recordVideo: {
                    dir: path.join(
                        workerInfo.project.outputDir,
                        "fixture-cultivo-virtual",
                    ),
                },
            });

            await page.goto("/app");
            await page
                .getByRole("link", { name: "Cultivos", exact: true })
                .click();
            await expect(
                page.getByRole("heading", { name: "Mis cultivos" }),
            ).toBeVisible();
            await page
                .getByRole("button", { name: "Nuevo cultivo" })
                .first()
                .click();

            const dialogo = page.getByRole("dialog");
            // Paso 1: tipo de cultivo
            await dialogo.getByRole("radio", { name: /^Virtual/ }).click();
            await dialogo.getByRole("button", { name: "Siguiente" }).click();
            // Paso 2: datos, lugar y modo de simulación
            await dialogo.getByLabel("Nombre", { exact: true }).fill(nombre);
            await dialogo
                .getByLabel("Especie")
                .selectOption({ label: "Fresa" });
            await dialogo.getByRole("radio", { name: "Tubos NFT" }).click();
            await dialogo
                .getByRole("radio", { name: /^Al aire libre/ })
                .click();
            await dialogo.getByRole("radio", { name: /^Media sombra/ }).click();
            await dialogo.getByRole("radio", { name: /^Manual/ }).click();
            await dialogo
                .getByRole("button", { name: "Crear cultivo" })
                .click();

            // Al crearse, SmartPot abre el detalle del cultivo.
            await expect(page).toHaveURL(/\/app\/crops\/[^/?]+$/);
            await expect(page.getByRole("heading", { level: 1 })).toHaveText(
                nombre,
            );
            const url = page.url();
            await page.waitForTimeout(2000); // el video alcanza a mostrar el cultivo recién creado
            await page.close();

            // No hace falta borrar el cultivo aquí: el proyecto teardown (e2e/account.teardown.ts) elimina la cuenta y
            // SmartPot borra con ella todos sus cultivos.
            await use({ nombre, url });
        },
        { scope: "worker", timeout: 120_000 },
    ],
});

export { expect };
