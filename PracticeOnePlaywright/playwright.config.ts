import { defineConfig } from "@playwright/test";

/**
 * Práctica 1: Toolshop (practicesoftwaretesting.com), SIN login.
 * No usa .env ni proyecto "setup": todos los tests navegan la tienda como visitante.
 * El login (SauceDemo, .env y auth.setup.ts) vive en PracticeTwoPlaywright.
 */
export default defineConfig({
    testDir: "./e2e",
    fullyParallel: false,
    retries: 0,
    workers: 7,
    timeout: 20_000,
    reporter: "html",
    use: {
        baseURL: "https://practicesoftwaretesting.com/",
        trace: "on-first-retry",
        screenshot: "only-on-failure",
        locale: "en-ES",
        testIdAttribute: "data-test",
        video: "retain-on-failure",
    },

    projects: [
        {
            name: "chromium",
            use: {
                channel: "chromium",
                viewport: null,
                launchOptions: {
                    // --start-maximized solo aplica con ventana (--headed). Sin ventana (headless), viewport: null
                    // deja una ventana angosta y Toolshop esconde el carrito tras el menú hamburguesa:
                    // --window-size fija un escritorio de 1920x1080 en los dos modos.
                    args: ["--start-maximized", "--window-size=1920,1080"],
                },
            },
        },
    ],

    /* Run your local dev server before starting the tests */
    // webServer: {
    //   command: 'npm run start',
    //   url: 'http://localhost:3000',
    //   reuseExistingServer: !process.env.CI,
    // },
});
