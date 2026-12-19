import { test, expect } from "../fixtures/base";

// Los tres tests corren en el mismo worker (fullyParallel: false): comparten un solo login y un solo cultivo virtual.
test.describe("Workshop SmartPot", () => {
    test("Login con la cuenta del .env", async ({ page }) => {
        await page.goto("/app");
        await expect(page).toHaveURL(/\/app/);
        await expect(
            page.getByRole("link", { name: "Cultivos", exact: true }),
        ).toBeVisible();
        await expect(
            page.getByText(process.env.FIRSTNAME!).first(),
        ).toBeVisible();
        await page.waitForTimeout(2000); // pausa final para que el video muestre el resultado
    });

    test("Crear cultivo virtual de fresas al aire libre, media sombra, manual y en tubos NFT", async ({
        page,
        cultivoVirtual,
    }) => {
        await test.step("El cultivo aparece en la sección Cultivos", async () => {
            await page.goto("/app");
            await page
                .getByRole("link", { name: "Cultivos", exact: true })
                .click();
            await expect(
                page.getByRole("heading", { name: "Mis cultivos" }),
            ).toBeVisible();
            await page
                .getByRole("heading", { name: cultivoVirtual.nombre })
                .click();
            await expect(page.getByRole("heading", { level: 1 })).toHaveText(
                cultivoVirtual.nombre,
            );
        });

        await test.step("Es virtual, de fresas y en tubos NFT", async () => {
            await expect(
                page.getByText("Virtual", { exact: true }),
            ).toBeVisible();
            await expect(page.getByText(/Fresa en tubos NFT ·/)).toBeVisible();
        });

        const secciones = page.getByRole("navigation", {
            name: "Secciones del cultivo",
        });

        await test.step("Está al aire libre y en media sombra (pestaña Ajustes)", async () => {
            await secciones.getByRole("button", { name: "Ajustes" }).click();
            await expect(
                page.getByRole("radio", { name: /^Al aire libre/ }),
            ).toBeChecked();
            await expect(
                page.getByRole("radio", { name: /^Media sombra/ }),
            ).toBeChecked();
        });

        await test.step("La simulación está en modo Manual (pestaña Simulación)", async () => {
            await secciones.getByRole("button", { name: "Simulación" }).click();
            await expect(
                page.getByRole("radio", { name: /^Manual/ }),
            ).toBeChecked();
        });
        await page.waitForTimeout(2000); // pausa final para que el video muestre el resultado
    });

    test("Encender un actuador en la sección Control del cultivo virtual", async ({
        page,
        cultivoVirtual,
    }) => {
        await page.goto(cultivoVirtual.url);
        await page
            .getByRole("navigation", { name: "Secciones del cultivo" })
            .getByRole("button", { name: "Control" })
            .click();

        const ventilador = page.getByRole("switch", {
            name: "Ventilador",
            exact: true,
        });
        await expect(ventilador).not.toBeChecked();
        // El switch se habilita cuando la simulación del cultivo está en línea.
        await expect(ventilador).toBeEnabled({ timeout: 60_000 }); // dentro del export

        await page.getByLabel("Duración de Ventilador").selectOption("300");
        await ventilador.click();

        await expect(ventilador).toBeChecked();
        const orden = page
            .getByRole("listitem")
            .filter({ hasText: "Encender ventilador por 5 min" });
        await expect(orden).toBeVisible();
        await expect(orden).toContainText("Ejecutado", { timeout: 60_000 });
        await expect(page.getByText(/Encendido · se apaga en/)).toBeVisible();
        await page
            .getByRole("heading", { name: "Últimos comandos" })
            .scrollIntoViewIfNeeded();
        await page.waitForTimeout(3000); // pausa final: ventilador encendido y comando "Ejecutado" en pantalla
    });
});
