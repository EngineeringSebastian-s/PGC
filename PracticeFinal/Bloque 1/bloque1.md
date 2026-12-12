# Bloque 1. Teoría aplicada

[← Volver al índice](../README.md)

## Pregunta 1. Tipos de prueba antes de salir a producción

**Situación:** cambió el cálculo del total del carrito y sale a producción mañana.

**Criterio de selección:** el total es lo que se le cobra al cliente y solo hay un día, así que las pruebas se eligen por el riesgo que cubren y se ordenan de la más rápida y barata a la más costosa (pirámide de Cohn). Si una falla, no se avanza a la siguiente.

**Supuestos:** total = Σ (precio unitario × cantidad), con dos decimales; existe un ambiente de pruebas, hay casos de regresión del carrito y el despliegue puede revertirse.

| Orden | Tipo de prueba | Qué se verifica | Justificación |
|---|---|---|---|
| 1 | Unitaria | La función de cálculo, con partición de equivalencia (uno o varios productos, precios decimales) y valores límite (carrito vacío, cantidad 1 y máxima). | Ahí está el cambio. Es la prueba más rápida y la que localiza el error con más precisión; los bordes son donde suele fallar una fórmula. |
| 2 | Humo | La versión candidata en el ambiente de pruebas: carga, permite iniciar sesión y muestra el total. | Si lo básico no funciona, no vale la pena ejecutar el resto. |
| 3 | Integración | El carrito calcula con los precios almacenados de cada producto. | Una función correcta puede recibir datos equivocados de otro componente. |
| 4 | API | El total que devuelve el servicio después de agregar, cambiar cantidades y eliminar. | Valida el *backend* sin depender de la interfaz, que es más lenta. |
| 5 | Regresión funcional | Los casos existentes del carrito. | Un cambio en el cálculo puede romper algo que ya funcionaba. |
| 6 | E2E | Agregar, pagar y confirmar: el total es el mismo en todo el flujo. | Cubre el riesgo más costoso: mostrar un valor y cobrar otro. Va después porque es lenta. |
| 7 | Exploratoria | Sesión corta sobre el carrito: cantidades altas, eliminar y volver a agregar. | Encuentra errores que ningún caso previó. |
| 8 | Aceptación | El dueño del producto revisa carritos con el nuevo cálculo. | Lo anterior verifica que está bien construido; esta valida que es la regla que pidió el negocio. |

**Después del despliegue** se repite la prueba de humo en producción y, si falla, se revierte.

**Qué se deja fuera:** pruebas de carga y de compatibilidad entre navegadores. El cambio es de lógica de cálculo y el plazo obliga a concentrarse en la exactitud del monto. Se incluirían si el cálculo se hiciera en el navegador o se volviera más costoso.

## Pregunta 2. Lectura de código con fixtures

Las respuestas se comprobaron ejecutando el código del enunciado, sin modificarlo, contra un servidor local que simula la aplicación. El proyecto y los comandos están en [Pregunta 2](Pregunta%202/REPORTE.md).

### 2.1 Letras al ejecutar solo "ver catálogo"

**C → E → D.** El fixture automático `logger` se prepara (C), corre el test (E) y luego se limpia `logger` (D). [Evidencia](Pregunta%202/evidencias/a-catalogo.txt).

### 2.2 ¿Se imprime la A?

**No.** Los fixtures son perezosos: solo se preparan si el test, u otro fixture que el test use, los pide. "Ver catálogo" solo pide `page`, así que `user` no se prepara y no aparecen A ni B. [Evidencia](Pregunta%202/evidencias/a-catalogo.txt).

### 2.3 ¿Se ejecuta `logger` aunque ningún test lo pida?

**Sí**, por la opción `{ auto: true }`: se ejecuta en todos los tests que usan este `test` extendido. Como depende de `page`, además obliga a crear una página en cada uno.

En "iniciar sesión" la secuencia es **C → A → F → B → D**: el fixture automático se prepara primero y la limpieza corre en orden inverso. [Evidencia](Pregunta%202/evidencias/b-login.txt).

### 2.4 Problema con 4 *workers* en paralelo

**Línea responsable (11):**

```ts
 9    user: async ({}, use) => {
10      console.log('A: creando usuario');
11      await use({ email: 'qa@tienda.com', password: 'Clave123*' });   // ← responsable
12      console.log('B: limpiando usuario');
13    },
```

**Problema:** todos los tests comparten la misma cuenta. Si uno cambia la contraseña mientras otro va a iniciar sesión, el segundo falla. Es estado compartido: el resultado depende del orden de ejecución y la prueba se vuelve intermitente (*flaky*). Además, el fixture dice crear y limpiar el usuario, pero no hace ninguna de las dos cosas.

**Corrección:** un usuario propio por test, creado antes y eliminado después.

```ts
user: async ({ request }, use, testInfo) => {
  const email = `qa+w${testInfo.workerIndex}-${Date.now()}@tienda.com`;
  const password = 'Clave123*';

  const res = await request.post('/api/users', { data: { email, password } });
  expect(res.ok()).toBeTruthy();

  await use({ email, password });

  await request.delete(`/api/users/${encodeURIComponent(email)}`);
},
```

`/api/users` representa la API de usuarios de la tienda. Un fixture con `scope: 'worker'` no basta: los tests de un mismo *worker* seguirían compartiendo la cuenta.

**Comprobación:**

| Escenario | Resultado | Evidencia |
|---|---|---|
| Fixture original, dos tests en paralelo | El login falló en 5 de 5 ejecuciones. | [d-problema-1](Pregunta%202/evidencias/d-problema-1.txt) |
| Un usuario por test | Pasaron los 4 tests en 5 de 5 ejecuciones. | [e-correccion-1](Pregunta%202/evidencias/e-correccion-1.txt) |
| Usuario por *worker* | El segundo test del *worker* falló. | [f-scope-worker](Pregunta%202/evidencias/f-scope-worker.txt) |

En la reproducción se forzó el orden con una espera. La intermitencia en un proyecto real es un razonamiento, no algo medido aquí. La línea `expect(res.ok())` se agregó después de estas ejecuciones.
