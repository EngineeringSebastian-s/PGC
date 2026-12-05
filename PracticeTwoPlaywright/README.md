# Práctica 2 de Playwright: SauceDemo, con login

Pruebas E2E contra **https://www.saucedemo.com** con usuario y contraseña. La navegación sin login (Toolshop) está
en [`PracticeOnePlaywright`](../PracticeOnePlaywright).

Temas: **variables de entorno** con `dotenv`, el **proyecto `setup`** que inicia sesión una sola vez, y
**`storageState`** para que los demás tests arranquen con la sesión iniciada.

## Estructura

| Archivo                   | Qué hace                                                                                                          |
|---------------------------|-------------------------------------------------------------------------------------------------------------------|
| `playwright.config.ts`    | Carga el `.env` y define dos proyectos: `setup` → `chromium`. `chromium` usa la sesión guardada (`storageState`). |
| `e2e/auth.setup.ts`       | Proyecto `setup`: inicia sesión con el `.env` y guarda la sesión en `playwright/.auth/user.json`.                |
| `e2e/login.spec.ts`       | `Iniciar Sesion`: prueba el formulario, por eso arranca **sin** sesión (`storageState` vacío).                   |
| `e2e/inventario.spec.ts`  | Tests que arrancan **con** la sesión: entrar directo al inventario y agregar la mochila al carrito.               |
| `fixtures/base.ts`        | Fixture `carritoConMochila`: agrega la *Sauce Labs Backpack* al carrito usando la sesión (sin login).            |
| `.env` / `.env.example`   | `BASE_URL`, `USER_NAME` y `USER_PASS`. El `.env` no se sube a git.                                                |

### Cómo funciona el login compartido

```
setup (1 vez)                                  chromium (cada test)
─────────────                                  ────────────────────
auth.setup.ts: login con el .env         ──→   storageState = playwright/.auth/user.json
→ guarda cookies en playwright/.auth/          → inventario.spec.ts entra directo a /inventory.html
                                               → login.spec.ts la vacía para probar el formulario
```

- `testMatch: /.*\.setup\.ts/` hace que el proyecto `setup` corra solo `auth.setup.ts`. Ojo con el punto escapado:
  `\.setup\ts` (sin el segundo punto) es un tabulador y no encuentra el archivo.
- `dependencies: ['setup']` garantiza que el login termine antes de cualquier test de `chromium`; si el login
  falla, los demás tests no corren.
- SauceDemo guarda la sesión en la cookie `session-username`: sin ella, `/inventory.html` devuelve al login.

## Configurar el `.env`

Copia `.env.example` a `.env` y llena el usuario y la contraseña. SauceDemo muestra sus usuarios de prueba en la
propia página de login.

```ini
BASE_URL=https://www.saucedemo.com
USER_NAME=...
USER_PASS=...
```

## Correr

```bash
cd PracticeTwoPlaywright
npm ci
npx playwright install chromium

npm test               # setup + todos los tests, sin ventana
npm run test:headed    # con ventana del navegador
npm run test:ui        # modo UI: paso a paso, con línea de tiempo
npm run test:debug     # inspector de Playwright (reemplaza a page.pause())
npm run report         # abre el último reporte HTML
```
