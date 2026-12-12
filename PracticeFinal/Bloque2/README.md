# Bloque 2. Pruebas de la HU-07 con Playwright

Suite que respalda [bloque2.md](bloque2.md). Cada caso de prueba (CP-01 a CP-08)
y cada hallazgo de la exploración (EXP-01 a EXP-03) es un test que guarda sus
capturas en `evidencias/<versión>/` y su video en
`evidencias/<versión>/videos/`. La carpeta depende de `BASE_URL`: `con-errores`
para la versión con errores y `normal` para la versión normal.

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
prueba. Si la cuenta no existe en la versión de `BASE_URL`, el proyecto `setup`
la registra antes de las pruebas.

## Ejecutar

| Qué | Comando |
|---|---|
| Versión con errores (la del `.env`) | `npm test` |
| Versión normal, como control | `$env:BASE_URL='https://practicesoftwaretesting.com'; npm test; Remove-Item Env:BASE_URL` |
| Abrir el reporte HTML | `npm run report` |
| Abrir un trace | `npm run trace -- test-results/<carpeta>/trace.zip` |

En la versión con errores fallan siete de los ocho casos y los tres EXP; cada
falla corresponde a un error reportado en `bloque2.md`. En la versión normal
pasan las 12 pruebas, setup incluido.

Las pruebas usan aserciones blandas (`expect.soft`): un caso sigue hasta el
final aunque una comprobación falle, y el reporte muestra todas las diferencias.
La pausa entre acciones (`SLOW_MO`) está en el `.env` para que los videos se
puedan seguir.

## Estructura

| Carpeta | Contenido |
|---|---|
| `pages/` | Clases de página: encabezado, login, registro, listado, producto y carrito |
| `fixtures/` | Usuario del `.env`, sesión automática, páginas, carrito precargado, capturas y videos |
| `tests/` | `cuenta.setup.ts`, un spec por grupo de criterios y `exploracion.spec.ts` |
| `evidencias/` | Capturas `.jpg` y videos `.webm` de la última ejecución en cada versión |
