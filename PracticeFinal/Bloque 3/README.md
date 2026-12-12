# Bloque 3. Automatización de CP-05 y CP-08 con Playwright

[← Volver al índice](../README.md)

Proyecto que automatiza dos casos de prueba del bloque 2 sobre la versión normal
de Toolshop (<https://practicesoftwaretesting.com>). La explicación de cómo
cumple cada criterio de la rúbrica está en [bloque3.md](bloque3.md).

## Requisitos

| Herramienta | Para qué | Verificado con |
|---|---|---|
| Node.js | Correr Playwright | 26.12.1 |
| Chromium de Playwright | Navegador de las pruebas | Playwright 1.66.0 |

## Preparar

```powershell
npm install
npx playwright install chromium
Copy-Item .env.example .env
```

En `.env` van el correo, la clave, el nombre y el apellido de una cuenta de
prueba. Si la cuenta no existe, el proyecto `setup` la registra antes de las
pruebas.

## Ejecutar

| Qué | Comando |
|---|---|
| Toda la suite | `npm test` |
| Solo un caso | `npx playwright test -g CP-05` |
| Con el navegador visible | `npm run test:headed` |
| Abrir el reporte HTML | `npm run report` |
| Abrir un trace guardado | `npm run trace -- evidencias/CP-05/trace.zip` |

Cada ejecución deja en `test-results/` el trace, la captura final y el video de
cada prueba. Los `trace.zip` de `evidencias/` son los de la ejecución del 12 de
diciembre de 2026, en la que pasaron las 3 pruebas (setup, CP-05 y CP-08).

El trace guarda lo que se escribe en cada campo, incluida la clave del login.
Por eso este bloque usa una cuenta propia, con datos ficticios y una clave que
no se usa en ningún otro lado.

## Estructura

| Carpeta | Contenido |
|---|---|
| `pages/` | Clases de página: login, registro, encabezado, listado, producto y carrito |
| `fixtures/` | `usuario.ts` lee la cuenta del `.env`; `base.ts` define los fixtures de usuario, sesión automática y páginas |
| `tests/` | `cuenta.setup.ts` (prepara la cuenta), `agregar-al-carrito.spec.ts` (CP-05) y `limite-de-cantidad.spec.ts` (CP-08) |
| `evidencias/` | `trace.zip` de CP-05 y de CP-08 |
