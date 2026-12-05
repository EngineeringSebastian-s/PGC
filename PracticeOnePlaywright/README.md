# Práctica 1 de Playwright: Toolshop, sin login

Pruebas E2E contra **https://practicesoftwaretesting.com** (Toolshop) navegando como visitante. Esta práctica
**no inicia sesión**: no usa `.env` ni proyecto `setup`. El login está en
[`PracticeTwoPlaywright`](../PracticeTwoPlaywright).

Temas: configuración base (`baseURL`, `testIdAttribute: 'data-test'`), localizadores (`getByTestId`, `getByText`)
y **fixtures** con `test.extend`.

## Estructura

| Archivo                 | Qué hace                                                                                                      |
|-------------------------|---------------------------------------------------------------------------------------------------------------|
| `playwright.config.ts`  | `baseURL` fija de Toolshop, `data-test` como atributo de test id, un solo proyecto `chromium`.                |
| `fixtures/base.ts`      | Fixture `carritoConMartillo`: busca "Hammer", abre el *Claw Hammer with Shock Reduction Grip* y lo agrega al carrito. |
| `e2e/toolshop.spec.ts`  | `Abrir tools y validar titulo` y `Buscar un martillo` (usa el fixture y verifica el martillo en el carrito).   |

### Cómo funciona el fixture

```
carritoConMartillo                          test "Buscar un martillo"
──────────────────                          ─────────────────────────
goto('/') → buscar "Hammer" → abrir   ──→   await use()  ──→  abrir el carrito → verificar el martillo
producto → "Add to cart" → badge = 1
```

- Todo lo que va **antes** de `await use()` prepara el escenario; lo que va **después** es la limpieza.
- Sin `await use()` el test nunca arranca: Playwright espera a que el fixture le entregue el control.
- El test pide el fixture por nombre (`async ({page, carritoConMartillo}) => …`) y recibe la misma `page`.

## Correr

```bash
cd PracticeOnePlaywright
npm ci
npx playwright install chromium

npm test               # todo, sin ventana
npm run test:headed    # con ventana del navegador
npm run test:ui        # modo UI: paso a paso, con línea de tiempo
npm run test:debug     # inspector de Playwright (reemplaza a page.pause())
npm run report         # abre el último reporte HTML
```
