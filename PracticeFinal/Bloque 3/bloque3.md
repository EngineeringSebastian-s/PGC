# Bloque 3. Automatización con Playwright

El proyecto está en `PracticeFinal/Bloque 3` y prueba la versión normal de
Toolshop (<https://practicesoftwaretesting.com>). Automatiza dos casos del
bloque 2. CP-05 es positivo: agrega dos veces el mismo producto y comprueba la
confirmación y el contador del carrito (CA-3 y CA-4). CP-08 es negativo: prueba
con valores límite el tope de cantidad en la página del producto y en el carrito
(CA-7).

Entre los dos recorren la página del producto, el ícono del carrito y el
carrito. En el bloque 2 ambos fallaron en la versión con errores (BUG-05,
BUG-06, BUG-09 y BUG-10), así que quedan como pruebas de regresión para esos
cuatro errores.

## Cumplimiento de la rúbrica

**Tabla 1.** Criterios del bloque 3 y dónde se cumplen.

| Tarea | Criterio | Dónde se cumple |
|---|---|---|
| 3.1 | Proyecto creado con `npm init playwright@latest` | Commit `bloque3: estructura inicial`, con el `package.json`, el `.gitignore` y el `playwright.config.ts` que genera el comando |
| 3.1 | `baseURL` configurada en `playwright.config.ts` | `baseURL: 'https://practicesoftwaretesting.com'` |
| 3.2 | Estructura con `pages/`, `fixtures/` y `tests/` | Seis clases de página, dos archivos de fixtures y tres archivos de prueba (tabla 2) |
| 3.3 | Fixture de usuario | `usuario`, en `fixtures/base.ts`, con los datos del `.env` |
| 3.3 | Fixture de inicio de sesión con `auto` | `sesion`, en `fixtures/base.ts`, declarado con `{auto: true}` |
| 3.4 | Dos casos del bloque 2, con el ID en un comentario | `// CP-05` en `tests/agregar-al-carrito.spec.ts` y `// CP-08` en `tests/limite-de-cantidad.spec.ts` |
| 3.5 | Selectores y acciones en las clases de página | Los tests solo usan métodos y localizadores de `pages/`; ninguno llama a `page` ni a `getBy...` |
| 3.6 | Trace activado y `trace.zip` guardado | `trace: {mode: 'on', ...}` en la configuración; `evidencias/CP-05/trace.zip` y `evidencias/CP-08/trace.zip` |
| Git | Tres commits con los mensajes exactos | `bloque3: estructura inicial`, `bloque3: avance` y `bloque3: entrega final` (tabla 4) |

## Estructura del proyecto

**Tabla 2.** Archivos por carpeta.

| Carpeta | Archivo | Contenido |
|---|---|---|
| `pages/` | `LoginPage.ts` | Campos de correo y clave, botón de ingreso, mensaje de error y título "My account" |
| | `RegistroPage.ts` | Formulario de registro, que solo usa la preparación de la cuenta |
| | `Encabezado.ts` | Contador del ícono del carrito |
| | `ListadoPage.ts` | Abrir el listado y entrar a un producto por su nombre |
| | `ProductoPage.ts` | Cantidad, botón "Add to cart" y lectura del aviso |
| | `CarritoPage.ts` | Abrir el carrito, leer y cambiar la cantidad de una línea, y leer el total |
| `fixtures/` | `usuario.ts` | Lee la cuenta del `.env` y avisa qué variable falta |
| | `base.ts` | Fixtures `usuario`, `sesion` (automático) y uno por cada clase de página |
| `tests/` | `cuenta.setup.ts` | Proyecto `setup`: registra la cuenta del `.env` si todavía no existe |
| | `agregar-al-carrito.spec.ts` | CP-05 |
| | `limite-de-cantidad.spec.ts` | CP-08 |

El fixture `usuario` entrega la cuenta del `.env`. El fixture `sesion` depende
de él: abre el login, inicia sesión y espera el título "My account". Como está
declarado con `{auto: true}`, Playwright lo ejecuta antes de cada test aunque el
test no lo nombre, y los casos arrancan con el cliente autenticado sin repetir
el login.

```ts
sesion: [async ({page, usuario}, use) => {
    const login = new LoginPage(page);
    await login.abrir();
    await login.iniciarSesion(usuario.correo, usuario.clave);
    await expect(login.tituloCuenta).toHaveText('My account');
    await use();
}, {auto: true}],
```

La cuenta no está escrita en el código. Antes de los tests corre el proyecto
`setup`, que intenta iniciar sesión con la cuenta del `.env` y la registra solo
si no existe. Con eso, quien evalúe puede correr la suite con una cuenta propia.

## Casos automatizados

Cada test lleva el ID del caso en un comentario y en el título, y divide su
recorrido con `test.step` según los pasos de la tabla del bloque 2; en el trace
el caso se lee paso por paso. Las comprobaciones son blandas (`expect.soft`): si
una falla, el test sigue y el reporte muestra todas las diferencias del caso.

**Tabla 3.** Casos automatizados y su resultado.

| ID | Caso del bloque 2 | Criterios | Tipo | Archivo | Datos | Resultado |
|---|---|---|---|---|---|---|
| CP-05 | Confirmación y contador del carrito al agregar | CA-3, CA-4 | Positivo | `tests/agregar-al-carrito.spec.ts` | Combination Pliers, 2 unidades y luego 3 | Aprobado |
| CP-08 | Cantidades fuera del límite en el producto y en el carrito | CA-7 | Negativo | `tests/limite-de-cantidad.spec.ts` | Pliers, 100 en el producto, 100 y 0 en el carrito | Aprobado |

<!-- markdownlint-disable MD013 -->
```ts
// CP-05: Confirmación y contador del carrito al agregar.
test('CP-05 Confirmación y contador del carrito al agregar', {tag: ['@CA-3', '@CA-4']}, async ({
    listado, producto, encabezado,
}) => {
    await test.step('Precondición: abrir Combination Pliers desde el listado', async () => {
        await listado.abrir();
        await listado.abrirProducto('Combination Pliers');
    });

    await test.step('Pasos 1 y 2: agregar 2 unidades, ver la confirmación y el ícono en 2', async () => {
        await producto.agregarAlCarrito(2);
        expect.soft(await producto.textoDelAviso()).toBe('Product added to shopping cart.');
        await expect.soft(encabezado.contadorCarrito).toHaveText('2');
    });

    await test.step('Pasos 3 y 4: agregar 3 unidades más y ver el ícono en 5', async () => {
        await producto.agregarAlCarrito(3);
        await expect.soft(encabezado.contadorCarrito).toHaveText('5');
    });
});
```
<!-- markdownlint-enable MD013 -->

## Ejecución y trace

La ejecución guardada es del 12 de diciembre de 2026, con Playwright 1.66.0 y
Chromium. `npx playwright test` pasó las 3 pruebas (setup, CP-05 y CP-08) en
unos 20 segundos. Antes, con `--repeat-each=3`, la suite también pasó completa,
sin fallos intermitentes.

Cada `trace.zip` guarda las acciones con una instantánea del DOM antes y después
de cada una, los pasos de `test.step`, los fixtures, el código fuente, el
tráfico de red, la captura final y el video. Se abre con
`npx playwright show-trace evidencias/CP-05/trace.zip`.

El trace va sin el screencast continuo. Con él, el de CP-08 pesaba 98 MB; sin él
pesa 4 MB, y el visor sigue mostrando la página en cada acción a partir de las
instantáneas del DOM.

El trace también guarda lo que se escribe en cada campo, incluida la clave del
login. Por eso la cuenta de este bloque es desechable: tiene datos ficticios y
una clave que no se usa en ningún otro lado.

## Commits

**Tabla 4.** Commits del bloque.

| Momento | Mensaje | Contenido |
|---|---|---|
| Al terminar la estructura | `bloque3: estructura inicial` | Proyecto generado con `npm init playwright@latest`, `baseURL` y carpetas vacías |
| A mitad del bloque | `bloque3: avance` | Configuración, clases de página, fixtures, preparación de la cuenta y CP-05 |
| Al terminar | `bloque3: entrega final` | CP-08, trace más liviano, `trace.zip` de los dos casos, README y este documento |
