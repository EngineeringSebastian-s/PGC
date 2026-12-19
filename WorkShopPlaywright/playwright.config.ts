import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(__dirname, ".env"), quiet: true });

export default defineConfig({
    testDir: "./e2e",
    fullyParallel: false,
    retries: 0,
    workers: 7,
    // smartpot.app es producción real: crear el cultivo y esperar la simulación toma más que un sitio de laboratorio.
    timeout: 120_000,
    expect: { timeout: 15_000 },
    reporter: [["list"], ["html", { open: "never" }]],
    use: {
        baseURL: process.env.BASE_URL,
        // Evidencia de todo lo que pasa, también cuando la prueba sale bien, para poder comprobarlo en el reporte.
        trace: "on",
        screenshot: "on",
        video: "on",
        // Pausa después de cada acción (clic, escribir, navegar) para que el video se vea a ritmo humano.
        // SLOW_MO=0 en el .env o en la terminal la quita.
        launchOptions: { slowMo: Number(process.env.SLOW_MO ?? 1000) },
        locale: "es-CO",
        testIdAttribute: "data-test",
    },

    projects: [
        {
            // Corre una sola vez antes que todo: registra la cuenta del .env.
            name: "setup",
            testMatch: /.*\.setup\.ts/,
            teardown: "teardown",
        },
        {
            // Corre una sola vez después de todo (ciclo cerrado): elimina la cuenta desde Perfil.
            name: "teardown",
            testMatch: /.*\.teardown\.ts/,
        },
        {
            // El login no va aquí con storageState fijo: lo hace el fixture de worker de fixtures/base.ts.
            name: "chromium",
            use: { ...devices["Desktop Chrome"] },
            dependencies: ["setup"],
        },
    ],
});
