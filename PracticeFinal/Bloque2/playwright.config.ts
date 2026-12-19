import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.join(__dirname, ".env"), quiet: true });

const pantalla = { width: 1440, height: 900 };

/**
 * Parcial de QA, bloque 2: HU-07 sobre Toolshop.
 * BASE_URL decide la versión: la con errores para el reporte y la normal para confirmar que los casos están bien
 * escritos. Toda la evidencia queda encendida, también cuando la prueba pasa.
 */
export default defineConfig({
    testDir: "./tests",
    fullyParallel: false,
    retries: 0,
    workers: 4,
    timeout: 120_000,
    expect: { timeout: 10_000 },
    reporter: [["list"], ["html", { open: "never" }]],
    use: {
        baseURL: process.env.BASE_URL,
        trace: "on",
        screenshot: "on",
        video: { mode: "on", size: pantalla },
        launchOptions: { slowMo: Number(process.env.SLOW_MO ?? 300) },
        locale: "en-US",
        testIdAttribute: "data-test",
    },

    projects: [
        {
            // Registra la cuenta del .env solo si todavía no puede iniciar sesión.
            name: "setup",
            testMatch: /.*\.setup\.ts/,
        },
        {
            name: "chromium",
            use: { ...devices["Desktop Chrome"], viewport: pantalla },
            dependencies: ["setup"],
        },
    ],
});
