import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "./tests",
    fullyParallel: true,
    workers: 4,
    reporter: "list",
    // Imprime el estado del servidor falso al terminar cada ejecución.
    globalTeardown: "./server/imprimir-estado.ts",
    use: {
        baseURL: "http://localhost:3100",
        trace: "off",
    },
    // Cada ejecución levanta un servidor nuevo, así que el estado empieza limpio.
    webServer: {
        command: "node server/mock-server.js",
        url: "http://localhost:3100/catalogo",
        reuseExistingServer: false,
    },
});
