# Workshop Playwright: SmartPot con fixtures de worker

Pruebas E2E con Playwright contra la versión en producción de **https://smartpot.app**. El flujo es:

1. Registrar la cuenta del `.env` **una sola vez**.
2. Hacer login con esa cuenta.
3. Ir a **Cultivos** y crear un cultivo **virtual** de **fresas**, **al aire libre**, en **media sombra**, con
   simulación **manual** y en **tubos NFT**.
4. Dentro del cultivo, en la pestaña **Control**, encender un actuador (el **ventilador**, por 5 min).
5. Al terminar todo, ir a **Perfil** y **eliminar la cuenta** (con ella se borran sus cultivos). Es un ciclo
   cerrado: cada ejecución registra la cuenta desde cero y la deja eliminada al final.

## Estructura

| Archivo                  | Qué hace                                                                                                                                                                                                                           |
|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `playwright.config.ts`   | Carga el `.env` y define tres proyectos: `setup` → `chromium` → `teardown`. Graba trace, video y capturas de **todos** los tests y aplica `slowMo` para que los videos se vean a ritmo humano.                                     |
| `e2e/auth.setup.ts`      | Proyecto `setup`: corre **una vez** antes que todo y registra la cuenta. Si la cuenta ya existe (por ejemplo, una ejecución interrumpida), SmartPot responde *"Ya existe una cuenta con este correo"*, no se crea otra y se sigue. |
| `fixtures/base.ts`       | Los **fixtures de worker**: `sesion` (login) y `cultivoVirtual` (crea el cultivo). También sobrescribe `storageState` para que cada test arranque con la sesión iniciada.                                                          |
| `e2e/smartpot.spec.ts`   | Los tests: login, verificación del cultivo creado y encendido del actuador en Control.                                                                                                                                             |
| `e2e/account.teardown.ts` | Proyecto `teardown`: corre **una vez** después de todos los tests (aunque alguno falle) y elimina la cuenta desde **Perfil**.                                                                                                      |
| `.env` / `.env.example`  | Datos de la cuenta y opciones. El `.env` no se sube a git.                                                                                                                                                                         |

### Cómo funcionan los fixtures de worker

```
setup (1 vez)            worker de chromium (1 vez por worker)                     cada test
─────────────            ───────────────────────────────────────                  ──────────
registro de la cuenta →  sesion: login → .auth/worker-0.json   ─┐
                         cultivoVirtual: crea "Fresas Workshop…" ├──→ storageState = sesion
                                                                 └──→ usa cultivoVirtual

teardown (1 vez, al final de todo)
──────────────────────────────────
sesion (login) → Perfil → "Eliminar mi cuenta" → "Sí, eliminar todo"
```

- `{scope: 'worker'}` hace que el fixture se prepare **una vez por worker** y lo compartan todos los tests de ese
  worker. Como `fullyParallel` es `false` y hay un solo archivo de tests, los tres tests corren en un solo worker:
  **un login y un solo cultivo** por ejecución.
- Un fixture de worker no puede usar `page` (es de cada test), por eso abre su propia página con `browser.newPage()`.
- Todo lo que va **después** de `await use(...)` es el *teardown*: corre cuando el worker termina.
- `auth.setup.ts` importa de `@playwright/test` y no de `fixtures/base.ts`, porque al registrarse todavía no hay
  sesión que reutilizar. `account.teardown.ts` sí importa de `fixtures/base.ts`: reutiliza el fixture `sesion`.
- El `setup` declara `teardown: 'teardown'` en la config. Así Playwright corre el proyecto `teardown` cuando terminan
  todos los proyectos que dependen de `setup`. Borrar la cuenta en el teardown de un fixture de worker no serviría:
  si un test falla, Playwright reinicia el worker y la cuenta desaparecería a mitad de la ejecución.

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
CONSERVAR_CUENTA=false    # opcional: true no elimina la cuenta al final (para revisarla en la web)
SLOW_MO=1000              # opcional: pausa en ms después de cada acción (0 = a toda velocidad)
```

Las variables de la terminal tienen prioridad sobre las del `.env`:

```powershell
# PowerShell
$env:SLOW_MO = '0'; npx playwright test; Remove-Item Env:SLOW_MO
```

```bash
# Git Bash
SLOW_MO=0 npx playwright test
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

### Modo UI (`--ui`): marcar los tres proyectos

El modo UI trabaja distinto a `npx playwright test`:

- La primera vez solo marca el **primer proyecto** de la config (`setup`), por eso al abrirlo solo aparece
  `auth.setup.ts`.
- Solo corre las dependencias (`setup` y `teardown`) si también están marcadas en el filtro.

Para ver y correr el flujo completo: debajo del cuadro *Filter*, haz clic en la línea **`Status: all Projects:
setup`** y en **PROJECTS** marca `setup`, `chromium` y `teardown`. El modo UI recuerda esa selección para la
próxima vez. Si marcas solo `chromium`, no se registra la cuenta (el teardown de la ejecución anterior la eliminó)
y el login del fixture `sesion` falla.

Salida esperada:

```
Running 5 tests using 1 worker
  ✓  1 [setup] › e2e\auth.setup.ts › registrar la cuenta del .env una sola vez
  ✓  2 [chromium] › e2e\smartpot.spec.ts › Workshop SmartPot › Login con la cuenta del .env
  ✓  3 [chromium] › e2e\smartpot.spec.ts › Workshop SmartPot › Crear cultivo virtual de fresas al aire libre, media sombra, manual y en tubos NFT
  ✓  4 [chromium] › e2e\smartpot.spec.ts › Workshop SmartPot › Encender un actuador en la sección Control del cultivo virtual
  ✓  5 [teardown] › e2e\account.teardown.ts › eliminar la cuenta desde Perfil
  5 passed (1.1m)
```

Con `SLOW_MO=1000` la ejecución tarda alrededor de un minuto; con `SLOW_MO=0`, unos 30 s.

## Verificar lo realizado

1. **Reporte HTML**: `npx playwright show-report`. En cada test están los pasos, la captura final, el **video** y
   el **trace**. En el test de `setup`, la anotación `registro` dice si la cuenta se creó en esa ejecución (lo
   normal) o si ya existía.
2. **Videos de los fixtures de worker**: el login y la creación del cultivo ocurren en `browser.newPage()`, fuera
   de los tests, así que sus videos no salen en el reporte. Quedan en:
    - `test-results/fixture-sesion/*.webm`: el login (uno por worker; el teardown también inicia sesión).
    - `test-results/fixture-cultivo-virtual/*.webm`: el diálogo **Nuevo cultivo** completo.
3. **Trace** de un test puntual: `npx playwright show-trace test-results/<carpeta-del-test>/trace.zip`. Muestra
   cada acción con el DOM, la red y la consola de ese momento.
4. **En la web**: como el teardown elimina la cuenta, para revisarla corre con `CONSERVAR_CUENTA=true`. Luego
   entra a https://smartpot.app con la cuenta del `.env`, ve a **Cultivos** y abre el cultivo **"Fresas Workshop
   &lt;número&gt;"** de la ejecución:
    - Encabezado: *Fresa en tubos NFT* y la etiqueta *Virtual*.
    - **Ajustes**: *Al aire libre* y *Media sombra* seleccionados.
    - **Simulación**: modo *Manual*.
    - **Control**: en *Últimos comandos* aparece *"Encender ventilador por 5 min"* con estado *Ejecutado* (el
      ventilador se apaga solo a los 5 minutos).

   La siguiente ejecución normal (sin `CONSERVAR_CUENTA`) encuentra la cuenta, sigue con ella y la elimina al final.

```powershell
# PowerShell
$env:CONSERVAR_CUENTA = 'true'; npx playwright test; Remove-Item Env:CONSERVAR_CUENTA
```

```bash
# Git Bash
CONSERVAR_CUENTA=true npx playwright test
```

## Problemas comunes

| Síntoma                                           | Causa y solución                                                                                                                                                                                                               |
|---------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Falla el `setup` y no corre nada más              | Los tests de `chromium` dependen de `setup`. Revisa que el `.env` exista y tenga `BASE_URL`.                                                                                                                                   |
| Falla el login en el fixture `sesion`             | La cuenta ya existía con **otra** contraseña. Usa el `PASSWORD` con el que se registró o cambia `MAIL`.                                                                                                                        |
| *Has alcanzado el límite de 5 cultivos virtuales* | Solo pasa si corres muchas veces seguidas con `CONSERVAR_CUENTA=true`: cada ejecución suma un cultivo y SmartPot permite 5 virtuales por cuenta. Corre una vez sin esa variable y la cuenta se elimina con todos sus cultivos. |
| Falla el `teardown`                               | La cuenta queda creada; la siguiente ejecución la reutiliza y la elimina al final.                                                                                                                                             |
| El switch del ventilador no se habilita           | La simulación del cultivo no está en línea; el test espera hasta 60 s. Revisa el estado del servicio.                                                                                                                          |

## Cambios respecto a la base de clase

- `testMatch: /.*\.setup\ts/` → `/.*\.setup\.ts/`: con `\t` (tabulación) la regex no encontraba `auth.setup.ts`.
- `setup('setup', async (page: Page) => ...)` → `async ({page}) => ...`: los tests reciben los fixtures en un objeto.
- En los ejemplos de clase, el fixture nunca llamaba `await use()`; aquí cada fixture lo llama.
- El login ya no se fija con `storageState: '.auth/user.json'` en la config: lo hace el fixture de worker `sesion`.
- Se quitó `e2e/example.spec.ts` (plantilla que probaba playwright.dev).
- `.env` y `.auth/` (cookies de sesión) quedaron en `.gitignore`.
- `.github/workflows/playwright.yml` no corre desde esta subcarpeta (GitHub solo lee `.github/` en la raíz del
  repositorio) y en CI tampoco existiría el `.env`.
