# Validación de la Pregunta 2 (Bloque 1)

Ejecutado con Playwright 1.66.0 y Chromium, en Windows, contra un servidor falso local (`server/mock-server.js`).

## Resultado

| Ítem | Lo que respondí en bloque1.md | Lo que mostró la ejecución | ¿Coincide? | Evidencia (archivo) |
|---|---|---|---|---|
| 2.1 | C → E → D | C → E → D | Sí | [a-catalogo.txt](evidencias/a-catalogo.txt) |
| 2.2 | No se imprime la A | No se imprime la A (tampoco la B) | Sí | [a-catalogo.txt](evidencias/a-catalogo.txt) |
| 2.3 | Sí corre, por `auto: true` | C y D aparecen en "ver catálogo", que no pide `logger` | Sí | [a-catalogo.txt](evidencias/a-catalogo.txt) |
| 2.3 (extra) | En "iniciar sesión": C → A → F → B → D | C → A → F → B → D. Con los dos tests juntos, cada uno repite su secuencia | Sí | [b-login.txt](evidencias/b-login.txt), [c-ambos.txt](evidencias/c-ambos.txt) |
| 2.4 problema | Falla el login por la contraseña compartida | Test X pasa y Test Y se queda en `/login`, en las 5 ejecuciones | Sí, con un matiz (ver abajo) | [d-problema-1.txt](evidencias/d-problema-1.txt) a `-5` |
| 2.4 corrección | Usuario único por test, sin fallos | 4 de 4 tests pasan en las 5 ejecuciones. Solo queda el usuario semilla | Sí | [e-correccion-1.txt](evidencias/e-correccion-1.txt) a `-5` |
| 2.4 alternativa (opcional) | `scope: 'worker'` no aísla dentro del worker | El test 2 falla en el mismo worker (0) después de que el test 1 cambió la contraseña | Sí | [f-scope-worker.txt](evidencias/f-scope-worker.txt) |

No hubo ninguna respuesta que la ejecución contradijera.

## Matiz sobre 2.4: la intermitencia no se observó

La primera versión de `bloque1.md` decía que la falla "aparece unas veces sí y otras no". Con este escenario eso **no se vio**: ejecuté X y Y sin ninguna sincronización 5 veces y Y falló las 5 ([d0-sin-sincronizar-1.txt](evidencias/d0-sin-sincronizar-1.txt) a `-5`).

La explicación más probable es que X es una sola llamada a la API, mientras Y tiene que abrir el navegador y llenar el formulario, así que X casi siempre llega primero. En un proyecto real, donde los tests duran distinto y se reparten de otra forma, el resultado sí puede variar. Eso es un razonamiento, no algo que esta validación haya demostrado.

Esa frase se reemplazó en `bloque1.md` por una redacción respaldada por la evidencia: la falla ocurre cuando otro test ya cambió la contraseña, y la intermitencia se presenta como razonamiento y no como resultado medido.

## Qué se ajustó para que fuera reproducible

- **Problema (`concurrencia-original.spec.ts`):** Y consulta `GET /api/state` hasta que la contraseña de `qa@tienda.com` ya no es `Clave123*`. Esto fuerza el orden "primero X, después Y".
- **Corrección (`concurrencia-aislada.spec.ts`):** como cada test tiene su propia cuenta, Y espera a que *alguna* cuenta tenga la contraseña nueva. X se mantiene vivo 4 segundos para que su usuario no se borre antes de que Y lo vea.
- **Repeticiones:** son 5 ejecuciones separadas, cada una con servidor nuevo y `--repeat-each=2` (4 tests en 4 workers). Así el cambio de contraseña de una ejecución no contamina la siguiente.

## Lo que no se verificó

- Que `logger` cree `page` antes de imprimir la C, y que por eso fuerce una página en todos los tests. Los dos tests del examen ya piden `page`, así que este código no permite distinguirlo.
- Nada se probó contra Toolshop ni contra una aplicación real; `/api/users` es del servidor falso.

## Mejora a la corrección (aplicada en `bloque1.md`)

Se agregó la comprobación `expect(res.ok()).toBeTruthy()` tras crear el usuario en el fixture corregido. Las ejecuciones de `e-correccion-*.txt` se hicieron con la versión sin esa línea, que no altera el flujo; `fixtures/user-aislado.ts` conserva la versión validada.

## Cómo repetir

Desde esta carpeta, en PowerShell. Si es un clon nuevo, primero `npm install` y `npx playwright install chromium`.

| Ejecución | Comando |
|---|---|
| Todo, regenerando las evidencias | `powershell -ExecutionPolicy Bypass -File .\ejecutar.ps1` |
| a) Solo "ver catálogo" | `npx playwright test tests/original.spec.ts -g "ver cat" --workers=1` |
| b) Solo "iniciar sesión" | `npx playwright test tests/original.spec.ts -g "iniciar ses" --workers=1` |
| c) Los dos | `npx playwright test tests/original.spec.ts --workers=1` |
| 2.4 problema | `npx playwright test tests/concurrencia-original.spec.ts --repeat-each=2` |
| 2.4 sin sincronizar | `$env:SIN_SINCRONIZAR='1'; npx playwright test tests/concurrencia-original.spec.ts --repeat-each=2; Remove-Item Env:SIN_SINCRONIZAR` |
| 2.4 corrección | `npx playwright test tests/concurrencia-aislada.spec.ts --repeat-each=2` |
| `scope: 'worker'` (debe fallar el test 2) | `npx playwright test tests/scope-worker.spec.ts --workers=1` |

El estado de `GET /api/state` se imprime al final de cada ejecución (`ESTADO FINAL`).
