# Bloque 1. Teoría aplicada

**Parcial de QA: pruebas, casos de prueba y automatización con Playwright**
Pruebas y Gestión de la Configuración · Politécnico Colombiano Jaime Isaza Cadavid
Presentado por: Valentina Villada Rendón

---

## Pregunta 1. Tipos de prueba antes de la salida a producción

### Contexto

El equipo de desarrollo modificó el cálculo del total del carrito y el cambio se despliega en producción al día siguiente. El total es el valor que se cobra al cliente, por lo que un error en este punto implica cobrar de más, cobrar de menos o impedir la compra. Dado que el plazo es de un día, las pruebas se seleccionan y se ordenan según el riesgo que cubre cada una.

### Marco de referencia

La selección se apoya en dos conceptos vistos en clase:

- **Verificación y validación.** La verificación responde *¿estamos construyendo el producto correctamente?*, es decir, que el nuevo cálculo esté bien implementado. La validación responde *¿estamos construyendo el producto correcto?*, es decir, que ese cálculo sea el que el negocio necesita. Antes de la salida a producción se requieren ambas.
- **Pirámide de Cohn.** En la base se ubican las pruebas unitarias, con el mayor retorno de inversión (ROI). Hacia arriba se ubican las pruebas de componente, de integración y de aceptación, luego las de interfaz y, en la cima, las exploratorias, que demandan más tiempo y esfuerzo. El orden de ejecución sube por la pirámide: primero lo rápido y económico, y al final lo costoso.

### Supuestos

El enunciado no detalla la regla de cálculo. Para que las pruebas tengan criterios verificables se adoptan los valores de la tabla 1. En un proyecto real provendrían del requisito y se confirmarían con el dueño del producto.

**Tabla 1.** Supuestos del diseño de las pruebas.

| Tema | Supuesto |
|---|---|
| Regla de cálculo | Total = suma de (precio unitario × cantidad) de cada producto del carrito. |
| Precisión | Montos con dos decimales. |
| Uso del total | El total se muestra en el carrito y es el mismo que se cobra al confirmar la compra. |
| Ambientes | Existe un ambiente de pruebas similar a producción y el despliegue puede revertirse. |
| Casos existentes | Existen casos de prueba funcionales del carrito y de la compra que pueden ejecutarse de nuevo como regresión. |

### Riesgos que orientan la selección

**Tabla 2.** Riesgos del cambio y pruebas que los cubren.

| ID | Riesgo | Impacto | Probabilidad | Pruebas que lo cubren |
|---|---|---|---|---|
| R1 | El nuevo cálculo produce un total incorrecto en algún caso (decimales, cantidades grandes, carrito vacío). | Alto | Alta | UNI-01, UNI-02 |
| R2 | El cálculo es correcto, pero el módulo del carrito o la API entregan otro valor (precio leído incorrectamente de la base de datos, campo vacío en el JSON). | Alto | Media | INT-01, API-01 |
| R3 | El total que ve el cliente no coincide con el que se cobra, o el cambio afecta funcionalidades del carrito que ya operaban. | Alto | Media | FUN-01, E2E-01 |
| R4 | Aparecen errores que ningún caso anticipó. | Medio | Media | EXP-01 |
| R5 | El nuevo cálculo no corresponde a lo que el negocio solicitó. | Alto | Baja | ACE-01 |
| R6 | La versión desplegada en producción no cumple lo básico. | Alto | Baja | HUM-01 |

### Pruebas seleccionadas y orden de ejecución

Cada etapa funciona como compuerta: si una prueba falla, no se avanza a la siguiente, porque ejecutar una prueba E2E sobre una función de cálculo defectuosa no aporta información útil.

**Tabla 3.** Pruebas en orden de ejecución.

| Orden | ID | Tipo | Qué se verifica | Criterio de aprobación | Justificación | Prioridad |
|---|---|---|---|---|---|---|
| 1 | UNI-01 | Unitaria | La función de cálculo, con **partición de equivalencia**: un producto, varios productos y productos con precio decimal. | Para cada clase el total es exactamente el esperado, con dos decimales. | El cambio reside en esta función. Es la base de la pirámide: la prueba más rápida y de mayor ROI. Si falla, las demás también fallarán. | Alta |
| 2 | UNI-02 | Unitaria | **Valores límite**: carrito vacío (total 0), cantidad 1, cantidad máxima permitida, precio mínimo y montos de muchas cifras. | Ningún caso genera error; el carrito vacío da 0 y los demás dan el valor esperado. | Los errores de cálculo se concentran en los bordes, que es donde un cambio de fórmula suele fallar. | Alta |
| 3 | INT-01 | Integración | Que el módulo del carrito trabaje correctamente con la base de datos: el total se calcula con los precios almacenados de cada producto. | El total coincide con el calculado manualmente a partir de los precios de la base de datos. | Una función correcta no garantiza que los módulos se comuniquen bien: los precios provienen de otro componente. | Alta |
| 4 | API-01 | API | El servicio REST del carrito, con Postman, tras agregar, cambiar cantidades y eliminar productos. | Código de respuesta 200; el JSON incluye el total, numérico y no vacío, igual a la suma de las líneas; tiempo de respuesta normal. | Valida la comunicación del *backend* y detecta errores antes de probar la interfaz gráfica, que es más lenta. | Alta |
| 5 | FUN-01 | Funcional (regresión del carrito) | Los casos de prueba del carrito: agregar productos, cambiar cantidades y eliminar, comparando en cada paso el total esperado con el obtenido. | Todos los casos quedan en estado "Aprobado". | Verifica que el sistema cumple el requisito y que lo que ya funcionaba sigue funcionando tras el cambio. | Alta |
| 6 | E2E-01 | E2E | El flujo completo del cliente: iniciar sesión, buscar un producto, agregarlo al carrito, pagar y confirmar la compra. | El total del carrito es el mismo en la confirmación de la compra. | Valida el sistema integrado y cubre el riesgo más costoso: que el cliente vea un valor y se le cobre otro. Se ubica al final de las automatizadas por ser la más lenta. | Alta |
| 7 | EXP-01 | Exploratoria | Sesión de 30 minutos sobre el carrito: cantidades altas, muchos productos, eliminar y volver a agregar. | Los hallazgos quedan documentados y ninguno es crítico. | Está en la cima de la pirámide: demanda más esfuerzo, pero detecta errores no previstos que los casos no cubren. | Media |
| 8 | ACE-01 | Aceptación (UAT) | El dueño del producto revisa carritos reales con el nuevo cálculo, según los criterios de aceptación. | El dueño del producto aprueba que los totales siguen la regla solicitada. | Es la validación final antes de producción: una regla mal interpretada supera todas las pruebas de verificación. | Alta |
| 9 | HUM-01 | Humo | Inmediatamente después del despliegue: ¿carga la aplicación?, ¿se puede iniciar sesión?, ¿se puede agregar un producto y ver el total? | Todo responde y no aparecen errores críticos. | Confirma que la versión desplegada es estable. Si falla, se revierte el despliegue de inmediato. | Alta |

### Pruebas que no se ejecutarían antes de la salida

- **No funcionales de rendimiento (carga).** Se incorporarían únicamente si el cambio encareciera el cálculo. Dado el plazo, el esfuerzo se concentra en el riesgo principal, que es la exactitud del monto.
- **Compatibilidad (Chrome, Firefox, Safari, Edge).** El cálculo se realiza en el servidor y el navegador solo muestra el valor, por lo que basta la prueba E2E en el navegador principal.

### Conclusión

El orden asciende por la pirámide de Cohn: primero las pruebas unitarias sobre la lógica modificada, donde el ROI es mayor; luego la integración y la API; después las pruebas funcionales y E2E sobre lo que ve el cliente; y al final la exploratoria. Hasta ese punto se verifica que el cálculo esté bien construido. La aceptación valida que sea el cálculo correcto y la prueba de humo confirma que lo desplegado funciona. Al tratarse de dinero, la prioridad no es ampliar la cantidad de tipos de prueba, sino garantizar que el mismo total llegue sin alteraciones desde la función hasta la compra.

---

## Pregunta 2. Lectura de código con fixtures

### Código analizado

Las líneas se numeran para poder referenciarlas en las respuestas.

```ts
 1  import { test as base, expect } from '@playwright/test';
 2
 3  type Fixtures = {
 4    user: { email: string; password: string };
 5    logger: void;
 6  };
 7
 8  export const test = base.extend<Fixtures>({
 9    user: async ({}, use) => {
10      console.log('A: creando usuario');
11      await use({ email: 'qa@tienda.com', password: 'Clave123*' });   // ← línea responsable (2.4)
12      console.log('B: limpiando usuario');
13    },
14    logger: [async ({ page }, use) => {
15      console.log('C: inicio de test');
16      await use();
17      console.log('D: fin de test');
18    }, { auto: true }],
19  });
20
21  test('ver catálogo', async ({ page }) => {
22    console.log('E: test catálogo');
23    await page.goto('/catalogo');
24  });
25
26  test('iniciar sesión', async ({ page, user }) => {
27    console.log('F: test login');
28    await page.goto('/login');
29    await page.getByLabel('Correo').fill(user.email);
30    await page.getByLabel('Contraseña').fill(user.password);
31    await page.getByRole('button', { name: 'Ingresar' }).click();
32    await expect(page).toHaveURL(/\/inicio/);
33  });
```

### Método de validación

Las respuestas se contrastaron ejecutando el código del enunciado, sin modificarlo, con Playwright 1.66.0 y Chromium sobre Windows. Como la aplicación del enunciado es hipotética, las rutas `/catalogo`, `/login` y `/inicio` se atendieron con un servidor local que simula el comportamiento necesario. Cada afirmación indica el archivo que la respalda. El proyecto completo, el reporte y los comandos para repetir las ejecuciones están en la carpeta [`Pregunta 2`](Pregunta%202/REPORTE.md).

### Cómo se ejecuta un fixture

Un fixture tiene tres momentos: el código previo a `use()` es la preparación (*setup*), `use()` entrega el valor y cede el control al test, y el código posterior es la limpieza (*teardown*). La limpieza se ejecuta en orden inverso a la preparación.

### 2.1 Letras impresas al ejecutar solo "ver catálogo"

```
C → E → D
```

**Tabla 4.** Secuencia de ejecución de "ver catálogo".

| Paso | Qué ocurre | Letra |
|---|---|---|
| 1 | Se prepara `logger`, porque es automático (línea 18). Antes se crea `page`, que es su dependencia. | C |
| 2 | `logger` llega a `use()` y cede el control al test. | — |
| 3 | Se ejecuta el cuerpo del test. | E |
| 4 | El test termina y se ejecuta la limpieza de `logger`. | D |

**Evidencia:** [a-catalogo.txt](Pregunta%202/evidencias/a-catalogo.txt) muestra exactamente `C`, `E`, `D`.

### 2.2 ¿Se imprime la letra A en "ver catálogo"?

**No.** En Playwright los fixtures se evalúan de forma perezosa: solo se preparan si el test, u otro fixture que el test utilice, los solicita en sus parámetros. "Ver catálogo" solo solicita `{ page }` (línea 21) y ningún fixture que use depende de `user`. Por lo tanto, `user` no se prepara y no se imprimen ni la A ni la B.

**Evidencia:** [a-catalogo.txt](Pregunta%202/evidencias/a-catalogo.txt) no contiene las letras A ni B.

### 2.3 ¿Se ejecuta `logger` aunque ningún test lo solicite?

**Sí.** La opción `{ auto: true }` de la línea 18 hace que el fixture se ejecute en todos los tests que usan este `test` extendido, lo soliciten o no. Es el mecanismo previsto para tareas transversales, como registrar el inicio y el fin de cada prueba.

Como `logger` declara `page` como dependencia (línea 14), también obliga a crear una página en todos los tests, incluso en los que no la necesiten.

En "iniciar sesión", la secuencia es:

```
C → A → F → B → D
```

El fixture automático se prepara primero (C), después el que solicita el test (A), luego corre el test (F) y la limpieza se ejecuta en orden inverso (B y después D).

**Evidencia:** en [a-catalogo.txt](Pregunta%202/evidencias/a-catalogo.txt) aparecen C y D en un test que no solicita `logger`. [b-login.txt](Pregunta%202/evidencias/b-login.txt) confirma la secuencia `C → A → F → B → D`, y [c-ambos.txt](Pregunta%202/evidencias/c-ambos.txt) muestra que cada test repite su propia secuencia al ejecutarse juntos.

### 2.4 Problema con 4 *workers* en paralelo

**Línea responsable:** la 11.

```ts
await use({ email: 'qa@tienda.com', password: 'Clave123*' });
```

**Problema.** El fixture entrega siempre la misma cuenta con credenciales fijas. Los 4 *workers* ejecutan tests al mismo tiempo y todos los que solicitan `user` inician sesión con esa única cuenta. Si otro test del proyecto cambia la contraseña antes de que este inicie sesión, el login de la línea 31 es rechazado y la aserción de la línea 32 no se cumple. Se trata de **estado compartido** entre pruebas que deberían estar **aisladas**, y su resultado depende del orden y del momento en que coincidan los tests, lo cual quien escribe la prueba no controla.

**Tabla 5.** Efecto del fixture actual en una ejecución paralela.

| Momento | Worker 1 | Worker 2 |
|---|---|---|
| t1 | Recibe `qa@tienda.com` / `Clave123*` | Recibe `qa@tienda.com` / `Clave123*` |
| t2 | Cambia la contraseña de la cuenta | Llena el formulario de login |
| t3 | Termina correctamente | El login falla: la contraseña ya no es `Clave123*` |

**Evidencia de la reproducción.** Se ejecutaron dos tests en paralelo con 4 *workers*, usando el fixture `user` del enunciado: el Test X cambia la contraseña de la cuenta compartida y el Test Y intenta iniciar sesión con la contraseña original una vez que el cambio se produjo. En las 5 ejecuciones el Test X pasó y el Test Y falló, quedándose en `/login` en lugar de llegar a `/inicio` ([d-problema-1.txt](Pregunta%202/evidencias/d-problema-1.txt) a [d-problema-5.txt](Pregunta%202/evidencias/d-problema-5.txt)).

**Alcance de la evidencia.** El orden "primero X, después Y" se forzó mediante una espera explícita en Y. Sin esa espera, Y también falló en las 5 ejecuciones ([d0-sin-sincronizar-1.txt](Pregunta%202/evidencias/d0-sin-sincronizar-1.txt) a [d0-sin-sincronizar-5.txt](Pregunta%202/evidencias/d0-sin-sincronizar-5.txt)), porque el cambio de contraseña es una sola llamada a la API y termina antes de que el otro test abra el navegador y envíe el formulario. No se observó variabilidad entre ejecuciones en este escenario. En un proyecto real, con tests de duración y reparto diferentes, el orden puede variar y el fallo se vuelve intermitente (*flaky*), pero ese comportamiento es un razonamiento y no un resultado medido aquí.

**El fixture tampoco limpia.** Al finalizar cada ejecución, la cuenta compartida quedó con la contraseña `NuevaClave456*` (línea `ESTADO FINAL` de cada archivo de evidencia), aunque el fixture imprimió `B: limpiando usuario`. El fixture declara que crea y limpia un usuario, pero no hace ninguna de las dos cosas, por lo que el estado de un test se filtra hacia los siguientes.

**Corrección propuesta.** Cada test utiliza su propio usuario: el fixture lo crea en la preparación con un correo único y lo elimina en la limpieza. Así, el cambio de contraseña de un test no afecta a ningún otro.

```ts
user: async ({ request }, use, testInfo) => {
  const email = `qa+w${testInfo.workerIndex}-${Date.now()}@tienda.com`;
  const password = 'Clave123*';

  console.log('A: creando usuario');
  const res = await request.post('/api/users', { data: { email, password } });
  expect(res.ok()).toBeTruthy();   // si la creación falla, el error se ve aquí y no en el login

  await use({ email, password });

  console.log('B: limpiando usuario');
  await request.delete(`/api/users/${encodeURIComponent(email)}`);
},
```

- **Correo único.** El índice del *worker* y la marca de tiempo evitan que dos tests compartan cuenta.
- **Creación y limpieza reales.** Las letras A y B describen lo que efectivamente ocurre y no quedan usuarios residuales en el ambiente.
- **Verificación de la creación.** La comprobación `expect(res.ok())` evita que una creación fallida se manifieste después como un login rechazado sin explicación evidente.
- **Endpoints supuestos.** `/api/users` representa la API de registro y eliminación de la tienda; en la práctica se utilizan los endpoints reales de la aplicación.

**Evidencia de la corrección.** Con el fixture aislado, los 4 tests pasaron en las 5 ejecuciones y, al terminar, solo permaneció el usuario semilla ([e-correccion-1.txt](Pregunta%202/evidencias/e-correccion-1.txt) a [e-correccion-5.txt](Pregunta%202/evidencias/e-correccion-5.txt)). La validación se ejecutó con la versión del fixture sin la línea `expect(res.ok())`; esa comprobación se incorporó después y solo agrega una verificación, sin alterar el flujo.

**Alternativa y su límite.** Un fixture con `{ scope: 'worker' }` crea un usuario por *worker* en lugar de uno por test, lo que es más rápido. Sin embargo, dentro de un mismo *worker* los tests se ejecutan en secuencia, de modo que un test que cambie la contraseña afecta a los siguientes de ese *worker*. Para los tests que modifican al usuario, la opción correcta es un usuario por test.

**Evidencia:** [f-scope-worker.txt](Pregunta%202/evidencias/f-scope-worker.txt) muestra que, en el worker 0, el test 1 cambia la contraseña y el test 2 falla al iniciar sesión.

### Resumen de la validación

**Tabla 6.** Respuestas contrastadas con la ejecución.

| Ítem | Respuesta | Resultado de la ejecución | Evidencia |
|---|---|---|---|
| 2.1 | C → E → D | Coincide | [a-catalogo.txt](Pregunta%202/evidencias/a-catalogo.txt) |
| 2.2 | No se imprime la A | Coincide (tampoco la B) | [a-catalogo.txt](Pregunta%202/evidencias/a-catalogo.txt) |
| 2.3 | `logger` se ejecuta por `auto: true` | Coincide | [a-catalogo.txt](Pregunta%202/evidencias/a-catalogo.txt), [b-login.txt](Pregunta%202/evidencias/b-login.txt) |
| 2.3 | En "iniciar sesión": C → A → F → B → D | Coincide | [b-login.txt](Pregunta%202/evidencias/b-login.txt), [c-ambos.txt](Pregunta%202/evidencias/c-ambos.txt) |
| 2.4 | El login falla por la contraseña compartida | Coincide en 5 de 5 ejecuciones | [d-problema-1.txt](Pregunta%202/evidencias/d-problema-1.txt) a `-5` |
| 2.4 | El fixture no limpia | Coincide: la cuenta quedó modificada | `ESTADO FINAL` en los archivos `d-problema` |
| 2.4 | Un usuario por test elimina el problema | Coincide en 5 de 5 ejecuciones | [e-correccion-1.txt](Pregunta%202/evidencias/e-correccion-1.txt) a `-5` |
| 2.4 | `scope: 'worker'` no aísla dentro del *worker* | Coincide | [f-scope-worker.txt](Pregunta%202/evidencias/f-scope-worker.txt) |
| 2.4 | La falla es intermitente en un proyecto real | No medido: razonamiento | Ver "Alcance de la evidencia" |
| 2.3 | `logger` fuerza la creación de `page` | No aislado en la ejecución: se deriva de que `logger` declara `page` como dependencia | Código, línea 14 |
