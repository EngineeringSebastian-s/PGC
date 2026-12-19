import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.join(__dirname, ".env"), quiet: true });

const pantalla = { width: 1440, height: 900 };

/**
 * Parcial de QA, bloque 3: CP-05 y CP-08 del bloque 2 automatizados sobre la versión normal de Toolshop.
 * Trace, captura y video quedan encendidos en todas las pruebas, también cuando pasan.
 */
export default defineConfig({
    testDir: "./tests",
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    timeout: 60_000,
    expect: { timeout: 10_000 },
    reporter: [["list"], ["html", { open: "never" }]],
    use: {
        baseURL: "https://practicesoftwaretesting.com",
        // Sin el screencast continuo cada trace.zip pasa de 50 MB a unos pocos; las instantáneas del DOM de cada
        // acción siguen dentro, y la captura y el video quedan aparte.
        trace: { mode: "on", screenshots: false },
        screenshot: "on",
        video: { mode: "on", size: pantalla },
        launchOptions: { slowMo: Number(process.env.SLOW_MO ?? 300) },
        // Toolshop traduce la interfaz según el idioma del navegador: en inglés los textos coinciden con el bloque 2.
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
