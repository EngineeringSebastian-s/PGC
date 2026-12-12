# Bloque 3. Automatización con Playwright

[← Volver al índice](../README.md)

Proyecto de Playwright sobre la [versión normal de Toolshop](https://practicesoftwaretesting.com) que automatiza dos casos del bloque 2:

| ID | Caso | CA | Tipo | Archivo | Datos |
|---|---|---|---|---|---|
| CP-05 | Confirmación y contador del carrito al agregar | 3, 4 | Positivo | [agregar-al-carrito.spec.ts](tests/agregar-al-carrito.spec.ts) | Combination Pliers: 2 unidades y luego 3 |
| CP-08 | Cantidades fuera del límite en el producto y en el carrito | 7 | Negativo | [limite-de-cantidad.spec.ts](tests/limite-de-cantidad.spec.ts) | Pliers: 100 en el producto; 100 y 0 en el carrito |

Entre los dos recorren la página del producto, el ícono del carrito y el carrito. En la versión con errores ambos fallaron (BUG-05, BUG-06, BUG-09 y BUG-10), así que quedan como pruebas de regresión de esos errores.

## Cumplimiento de la rúbrica

| Tarea | Criterio | Dónde se cumple |
|---|---|---|
| 3.1 | Proyecto creado con `npm init playwright@latest` | Commit `bloque3: estructura inicial` |
| 3.1 | `baseURL` configurada | [playwright.config.ts](playwright.config.ts): `https://practicesoftwaretesting.com` |
| 3.2 | Carpetas `pages/`, `fixtures/` y `tests/` | Ver [Estructura](#estructura) |
| 3.3 | Fixture de usuario | `usuario`, en [fixtures/base.ts](fixtures/base.ts) |
| 3.3 | Fixture de inicio de sesión con `auto` | `sesion`, en [fixtures/base.ts](fixtures/base.ts), con `{auto: true}` |
| 3.4 | Dos casos con el ID en un comentario | `// CP-05` y `// CP-08` al inicio de cada test |
| 3.5 | Selectores y acciones en las clases de página | Los tests solo usan métodos y localizadores de `pages/`; ninguno usa `page` ni `getBy...` |
| 3.6 | Trace activado y `trace.zip` guardado | `trace: {mode: 'on'}`; [CP-05](evidencias/CP-05/trace.zip) y [CP-08](evidencias/CP-08/trace.zip) |
| Git | Tres commits con los mensajes exactos | `bloque3: estructura inicial`, `bloque3: avance` y `bloque3: entrega final` |

## Estructura

| Carpeta | Contenido |
|---|---|
| `pages/` | `LoginPage`, `RegistroPage`, `Encabezado`, `ListadoPage`, `ProductoPage` y `CarritoPage` |
| `fixtures/` | `usuario.ts` lee la cuenta del `.env`; `base.ts` define `usuario`, `sesion` y un fixture por página |
| `tests/` | `cuenta.setup.ts` registra la cuenta si no existe; un archivo por caso |
| `evidencias/` | `trace.zip` de cada caso |

## Inicio de sesión automático

`sesion` depende de `usuario`: abre el login, inicia sesión y espera el título "My account". Por `{auto: true}`, Playwright lo ejecuta antes de cada test aunque el test no lo pida, así que todos empiezan con el cliente autenticado.

```ts
sesion: [async ({page, usuario}, use) => {
    const login = new LoginPage(page);
    await login.abrir();
    await login.iniciarSesion(usuario.correo, usuario.clave);
    await expect(login.tituloCuenta).toHaveText('My account');
    await use();
}, {auto: true}],
```

La cuenta no está en el código: viene del `.env`, y el proyecto `setup` la registra solo si todavía no existe. Así, cualquiera puede ejecutar la suite con su propia cuenta.

## Casos automatizados

Cada test divide su recorrido con `test.step`, siguiendo los pasos del caso en el bloque 2, de modo que el trace se lee paso a paso. Las comprobaciones son blandas (`expect.soft`): si una falla, el test continúa y el reporte muestra todas las diferencias.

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

## Ejecución y trace

| Elemento | Valor |
|---|---|
| Fecha | 12 de diciembre de 2026 |
| Entorno | Playwright 1.66.0, Chromium |
| Resultado | 3 de 3 pruebas aprobadas (setup, CP-05 y CP-08), en unos 20 s |
| Estabilidad | Con `--repeat-each=3` también pasó completa, sin fallos intermitentes |

Cada `trace.zip` incluye las acciones con el DOM antes y después de cada una, los pasos, la red, la captura final y el video. Se abre con `npx playwright show-trace evidencias/CP-05/trace.zip`.

- **Tamaño:** se desactivó el screencast continuo del trace. El de CP-08 bajó de 98 MB a 4 MB y el visor sigue mostrando la página en cada acción.
- **Datos sensibles:** el trace guarda lo que se escribe, incluida la clave. Por eso se usa una cuenta desechable, con datos ficticios.

Instrucciones de ejecución: [README](README.md).
