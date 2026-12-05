# Workshop Playwright: SmartPot con fixtures de worker

Pruebas E2E con Playwright contra la versión en producción de **https://smartpot.app**. El flujo es:

1. Registrar la cuenta del `.env` **una sola vez**.
2. Hacer login con esa cuenta.
3. Ir a **Cultivos** y crear un cultivo **virtual** de **fresas**, **al aire libre**, en **media sombra**, con
   simulación **manual** y en **tubos NFT**.
4. Dentro del cultivo, en la pestaña **Control**, encender un actuador (el **ventilador**, por 5 min).

## Estructura

| Archivo | Qué hace |
| --- | --- |
| `playwright.config.ts` | Carga el `.env`, define el proyecto `setup` y el proyecto `chromium` (que depende de `setup`). Graba trace, video y capturas de **todos** los tests para poder revisarlos. |
| `e2e/auth.setup.ts` | Proyecto `setup`: corre **una vez** antes que todo y registra la cuenta. Si la cuenta ya existe, SmartPot responde *"Ya existe una cuenta con este correo"* y no se crea otra. |
| `fixtures/base.ts` | Los **fixtures de worker**: `sesion` (login) y `cultivoVirtual` (crea el cultivo). También sobrescribe `storageState` para que cada test arranque con la sesión iniciada. |
| `e2e/smartpot.spec.ts` | Los tests: login, verificación del cultivo creado y encendido del actuador en Control. |
| `.env` / `.env.example` | Datos de la cuenta. El `.env` no se sube a git. |

### Cómo funcionan los fixtures de worker

```
setup (1 vez)            worker de chromium (1 vez por worker)                    cada test
─────────────            ───────────────────────────────────────                 ──────────
registro de la cuenta →  sesion: login → .auth/worker-0.json  ─┐
                         cultivoVirtual: crea "Fresas Workshop…" ├──→ storageState = sesion
                                                                 └──→ usa cultivoVirtual
                         (teardown al final: borra el cultivo solo si BORRAR_CULTIVO=true)
```

- `{scope: 'worker'}` hace que el fixture se prepare **una vez por worker** y lo compartan todos los tests de ese
  worker. Como `fullyParallel` es `false` y hay un solo archivo de tests, los tres tests corren en un solo worker:
  **un login y un solo cultivo** por ejecución.
- Un fixture de worker no puede usar `page` (es de cada test), por eso abre su propia página con `browser.newPage()`.
- Todo lo que va **después** de `await use(...)` es el *teardown*: corre cuando el worker termina.
- `auth.setup.ts` importa de `@playwright/test` y no de `fixtures/base.ts`, porque al registrarse todavía no hay
  sesión que reutilizar.

## Requisitos

- Node.js 20 o superior.
- Instalar dependencias y el navegador (desde esta carpeta):

```bash
cd WorkShopPlaywright
npm ci
npx playwright install chromium
```

## Configurar el `.env`

Copia `.env.example` a `.env` y llena los datos:

```ini
BASE_URL=https://smartpot.app
MAIL=correo@ejemplo.com
PASSWORD=Clave12345       # mínimo 8 caracteres, con mayúscula, minúscula y número
FIRSTNAME=Nombre
LASTNAME=Apellido
BORRAR_CULTIVO=false      # opcional, ver "Límite de cultivos virtuales"
```

## Ejecutar

```bash
npx playwright test                 # todo, sin ver el navegador
npx playwright test --headed        # viendo el navegador
npx playwright test --ui            # modo UI: paso a paso, con línea de tiempo
npx playwright test --debug         # inspector, se detiene en cada acción
npx playwright test -g "Control"    # solo el test cuyo nombre contiene "Control"
npx playwright test --list          # lista los tests sin correrlos
```

Salida esperada:

```
Running 4 tests using 1 worker
  ✓  1 [setup] › e2e\auth.setup.ts › registrar la cuenta del .env una sola vez
  ✓  2 [chromium] › e2e\smartpot.spec.ts › Workshop SmartPot › Login con la cuenta del .env
  ✓  3 [chromium] › e2e\smartpot.spec.ts › Workshop SmartPot › Crear cultivo virtual de fresas al aire libre, media sombra, manual y en tubos NFT
  ✓  4 [chromium] › e2e\smartpot.spec.ts › Workshop SmartPot › Encender un actuador en la sección Control del cultivo virtual
  4 passed
```

## Verificar lo realizado

1. **Reporte HTML**: `npx playwright show-report`. En cada test están los pasos, la captura final, el **video** y
   el **trace**. En el test de `setup`, la anotación `registro` dice si la cuenta se creó en esa ejecución o si ya
   existía.
2. **Trace** de un test puntual: `npx playwright show-trace test-results/<carpeta-del-test>/trace.zip`. Muestra
   cada acción con el DOM, la red y la consola de ese momento.
3. **En la web**: entra a https://smartpot.app con la cuenta del `.env`, ve a **Cultivos** y abre el cultivo
   **"Fresas Workshop &lt;número&gt;"** de la ejecución:
   - Encabezado: *Fresa en tubos NFT* y la etiqueta *Virtual*.
   - **Ajustes**: *Al aire libre* y *Media sombra* seleccionados.
   - **Simulación**: modo *Manual*.
   - **Control**: en *Últimos comandos* aparece *"Encender ventilador por 5 min"* con estado *Ejecutado* (el
     ventilador se apaga solo a los 5 minutos).

## Límite de cultivos virtuales

SmartPot permite **máximo 5 cultivos virtuales por cuenta**. Cada ejecución crea uno nuevo, así que a la sexta el
botón *Virtual* sale deshabilitado y el test falla. Dos opciones:

- Borrar a mano los cultivos viejos en **Cultivos → (cultivo) → Ajustes → Eliminar**.
- Correr con `BORRAR_CULTIVO=true`: el teardown del fixture `cultivoVirtual` elimina el cultivo al terminar. La
  variable de la terminal tiene prioridad sobre la del `.env`:

```powershell
# PowerShell
$env:BORRAR_CULTIVO = 'true'; npx playwright test; Remove-Item Env:BORRAR_CULTIVO
```

```bash
# Git Bash
BORRAR_CULTIVO=true npx playwright test
```

## Problemas comunes

| Síntoma | Causa y solución |
| --- | --- |
| Falla el `setup` y no corre nada más | Los tests de `chromium` dependen de `setup`. Revisa que el `.env` exista y tenga `BASE_URL`. |
| Falla el login en el fixture `sesion` | La cuenta ya existía con **otra** contraseña. Usa el `PASSWORD` con el que se registró o cambia `MAIL`. |
| *Has alcanzado el límite de 5 cultivos virtuales* | Ver la sección anterior. |
| El switch del ventilador no se habilita | La simulación del cultivo no está en línea; el test espera hasta 60 s. Revisa el estado del servicio. |

## Cambios respecto a la base de clase

- `testMatch: /.*\.setup\ts/` → `/.*\.setup\.ts/`: con `\t` (tabulación) la regex no encontraba `auth.setup.ts`.
- `setup('setup', async (page: Page) => ...)` → `async ({page}) => ...`: los tests reciben los fixtures en un objeto.
- En los ejemplos de clase, el fixture nunca llamaba `await use()`; aquí cada fixture lo llama.
- El login ya no se fija con `storageState: '.auth/user.json'` en la config: lo hace el fixture de worker `sesion`.
- Se quitó `e2e/example.spec.ts` (plantilla que probaba playwright.dev).
- `.env` y `.auth/` (cookies de sesión) quedaron en `.gitignore`.
- `.github/workflows/playwright.yml` no corre desde esta subcarpeta (GitHub solo lee `.github/` en la raíz del
  repositorio) y en CI tampoco existiría el `.env`.
