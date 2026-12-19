import { defineConfig } from "@playwright/test";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(__dirname, ".env"), quiet: true });

/**
 * Práctica 2: SauceDemo (saucedemo.com), CON login.
 * - El .env trae BASE_URL, USER_NAME y USER_PASS (copia .env.example a .env).
 * - El proyecto "setup" (e2e/auth.setup.ts) inicia sesión UNA vez y la guarda en playwright/.auth/user.json.
 * - El proyecto "chromium" depende de "setup" y arranca cada test con esa sesión (storageState).
 * Toolshop, sin login, vive en PracticeOnePlaywright.
 */
export default defineConfig({
    testDir: "./e2e",
    fullyParallel: false,
    retries: 0,
    workers: 7,
    timeout: 20_000,
    reporter: "html",
    use: {
        baseURL: process.env.BASE_URL,
        trace: "on-first-retry",
        screenshot: "only-on-failure",
        video: "retain-on-failure",
        locale: "en-ES",
        testIdAttribute: "data-test",
    },

    projects: [
        {
            // Corre antes que todo: hace el login y guarda la sesión.
            name: "setup",
            testMatch: /.*\.setup\.ts/,
        },
        {
            name: "chromium",
            use: {
                channel: "chromium",
                viewport: null,
                launchOptions: {
                    // --start-maximized aplica con ventana (--headed); --window-size fija 1920x1080 sin ventana.
                    args: ["--start-maximized", "--window-size=1920,1080"],
                },
                // La sesión que guardó auth.setup.ts: cada test arranca con el login ya hecho.
                storageState: path.join(
                    __dirname,
                    "playwright",
                    ".auth",
                    "user.json",
                ),
            },
            dependencies: ["setup"],
        },
    ],
});
