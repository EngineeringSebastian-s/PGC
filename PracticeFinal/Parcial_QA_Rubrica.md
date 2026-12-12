# Parcial de QA: pruebas, casos de prueba y automatización con Playwright

**Docente:** Fabian · **Fecha:** 11 de diciembre de 2026 ·
**Duración total:** 3 horas

Nombre: ______________________ Grupo: ______

> Transcripción en limpio de `Parcial de QA enunciado para estudiantes.pdf`
> (4 páginas), ordenada como rúbrica. Los tiempos y pesos son los del
> enunciado. Las casillas de cada bloque convierten los requisitos del
> enunciado en criterios verificables; el PDF no reparte puntos dentro de
> cada bloque, así que aquí tampoco.

## 1. Distribución de la nota

| Bloque    | Tema                                     | Tiempo      | Peso      |
| --------- | ---------------------------------------- | ----------- | --------- |
| 1         | Teoría aplicada (en papel)               | 35 min      | 20 %      |
| 2         | Exploración y diseño de casos de prueba  | 45 min      | 30 %      |
| 3         | Automatización con Playwright desde cero | 100 min     | 50 %      |
| **Total** |                                          | **180 min** | **100 %** |

El parcial se resuelve en orden. Hay que leer todo el enunciado antes de
empezar.

## 2. Instrucciones generales

| Aspecto                | Condición                                                                                                                                                                        |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Aplicación bajo prueba | Toolshop. En el bloque 2 usa la versión con errores (<https://with-bugs.practicesoftwaretesting.com>). En el bloque 3 usa la versión normal (<https://practicesoftwaretesting.com>). |
| Repositorio            | Crea uno nuevo y público en GitHub al iniciar el bloque 3.                                                                                                                       |
| Bloque 1               | Se resuelve en papel, sin computador ni celular.                                                                                                                                 |
| Evidencia              | Toda afirmación debe tener evidencia: capturas, trace de Playwright o salida del reporte.                                                                                        |
| Anuncios               | Durante el examen el docente puede anunciar cambios. Atiende los anuncios.                                                                                                       |
| Preguntas en el puesto | El docente puede pasar por tu puesto y hacerte preguntas sobre tu código.                                                                                                        |
| Cuenta en Toolshop     | Regístrate en Toolshop con tu propia cuenta, en las dos versiones. No uses la cuenta de demostración: se bloquea cuando muchas personas la usan al tiempo.                        |

Lista de chequeo transversal:

- [ ] Cuenta propia registrada en la versión con errores de Toolshop.
- [ ] Cuenta propia registrada en la versión normal de Toolshop.
- [ ] Cada afirmación del parcial respaldada con captura, trace de
      Playwright o salida del reporte.

## 3. Bloque 1: Teoría aplicada (20 %, 35 min, en papel)

### Pregunta 1: Tipos de prueba

> El equipo de desarrollo cambió la forma en que la tienda calcula el total
> del carrito. El cambio sale a producción mañana.

1. ¿Qué tipos de prueba ejecutarías antes de la salida a producción?
2. ¿En qué orden los ejecutarías?
3. Justifica cada decisión. Se califica la justificación, no la lista.

| Criterio                    | Qué se verifica                                                            |
| --------------------------- | -------------------------------------------------------------------------- |
| Tipos de prueba             | Nombra los tipos de prueba que ejecutaría antes de la salida a producción. |
| Orden                       | Define en qué orden los ejecutaría.                                        |
| Justificación (lo que pesa) | Justifica cada tipo y su lugar en el orden. La lista sola no se califica.  |

### Pregunta 2: Lectura de código con fixtures

Lee el siguiente código y responde.

```ts
import { test as base, expect } from '@playwright/test';

type Fixtures = {
  user: { email: string; password: string };
  logger: void;
};

export const test = base.extend<Fixtures>({
  user: async ({}, use) => {
    console.log('A: creando usuario');
    await use({ email: 'qa@tienda.com', password: 'Clave123*' });
    console.log('B: limpiando usuario');
  },
  logger: [async ({ page }, use) => {
    console.log('C: inicio de test');
    await use();
    console.log('D: fin de test');
  }, { auto: true }],
});

test('ver catálogo', async ({ page }) => {
  console.log('E: test catálogo');
  await page.goto('/catalogo');
});

test('iniciar sesión', async ({ page, user }) => {
  console.log('F: test login');
  await page.goto('/login');
  await page.getByLabel('Correo').fill(user.email);
  await page.getByLabel('Contraseña').fill(user.password);
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page).toHaveURL(/\/inicio/);
});
```

1. Escribe en orden las letras que se imprimen al ejecutar solo el test
   "ver catálogo".
2. ¿Se imprime la letra A en el test "ver catálogo"? Explica por qué.
3. Ningún test pide el fixture `logger`. ¿Se ejecuta de todas formas?
   ¿Por qué?
4. Los tests se ejecutan en paralelo con 4 workers, y otros tests del
   proyecto cambian la contraseña del usuario. ¿Qué problema aparece con
   este fixture `user`? Marca en el código la línea responsable y propone
   cómo corregirlo.

| Ítem | Criterio                                                                                               |
| ---- | ------------------------------------------------------------------------------------------------------ |
| 2.1  | Escribe, en orden, las letras impresas al ejecutar solo "ver catálogo".                                |
| 2.2  | Dice si se imprime la A en "ver catálogo" y explica por qué.                                           |
| 2.3  | Dice si `logger` se ejecuta aunque ningún test lo pida y explica por qué.                              |
| 2.4a | Identifica el problema del fixture `user` con 4 workers en paralelo y tests que cambian la contraseña. |
| 2.4b | Marca en el código la línea responsable.                                                               |
| 2.4c | Propone una corrección.                                                                                |

## 4. Bloque 2: Exploración y diseño de casos de prueba (30 %, 45 min)

Trabaja con la siguiente historia de usuario y con la aplicación bajo
prueba, en la **versión con errores** de Toolshop.

### HU-07: Encontrar productos y gestionar el carrito

> Como cliente registrado de Toolshop, quiero encontrar productos,
> agregarlos al carrito, cambiar sus cantidades y eliminarlos, para comprar
> exactamente lo que necesito.

#### Criterios de aceptación

| N.º | Criterio de aceptación                                                                        | Cubierto por (ID de caso) |
| --- | --------------------------------------------------------------------------------------------- | ------------------------- |
| 1   | El listado de productos se puede ordenar y filtrar por precio para encontrar lo que se busca. |                           |
| 2   | Desde la página de un producto, el cliente puede elegir la cantidad y agregarlo al carrito.   |                           |
| 3   | Al agregar un producto, el sistema confirma la acción al cliente.                             |                           |
| 4   | El ícono del carrito refleja los productos agregados.                                         |                           |
| 5   | El carrito muestra cada producto con su precio y el total de la compra.                       |                           |
| 6   | El cliente puede eliminar productos del carrito.                                              |                           |
| 7   | La cantidad de un producto no puede superar un límite razonable.                              |                           |

### Tareas

1. **Preguntas al Product Owner.** Identifica qué criterios de aceptación no
   están claros y escribe las preguntas que le harías al Product Owner para
   aclararlos.
2. **Casos de prueba.** Escribe de 6 a 8 casos de prueba que cubran cada
   criterio de aceptación, con escenarios positivos y negativos. Cada caso
   debe tener: ID, título, precondiciones, pasos, datos de prueba y
   resultado esperado.
3. **Reporte de errores.** Explora la aplicación y reporta los errores que
   encuentres. Cada reporte debe tener: título, pasos para reproducir,
   resultado esperado, resultado obtenido y una captura de pantalla.

### Criterios de evaluación del bloque 2

#### Tarea 1: Preguntas al Product Owner

- [ ] Identifica qué criterios de aceptación no están claros.
- [ ] Escribe las preguntas al Product Owner que aclaran cada uno.

#### Tarea 2: Casos de prueba

- [ ] Entre 6 y 8 casos de prueba.
- [ ] Los casos cubren los 7 criterios de aceptación.
- [ ] Hay escenarios positivos y negativos.
- [ ] Cada caso tiene los seis campos exigidos:

| ID  | Título | Precondiciones | Pasos | Datos de prueba | Resultado esperado |
| --- | ------ | -------------- | ----- | --------------- | ------------------ |

#### Tarea 3: Reporte de errores

- [ ] Los errores salen de explorar la versión con errores de Toolshop.
- [ ] Cada reporte tiene los cinco campos exigidos:

| Título | Pasos para reproducir | Resultado esperado | Resultado obtenido | Captura de pantalla |
| ------ | --------------------- | ------------------ | ------------------ | ------------------- |

## 5. Bloque 3: Automatización con Playwright (50 %, 100 min)

Crea desde cero un proyecto de Playwright y súbelo a un repositorio nuevo
en GitHub. Se trabaja con la **versión normal** de Toolshop.

### Tareas

1. Crea el proyecto con `npm init playwright@latest` y configura la
   `baseURL` de la aplicación en `playwright.config.ts`.
2. Organiza el proyecto con la arquitectura vista en clase: carpeta
   `pages/` para las clases de página, `fixtures/` para los fixtures y
   `tests/` para las pruebas.
3. Implementa un fixture de usuario y un fixture de inicio de sesión con
   `auto`, de forma que los tests empiecen con el cliente ya autenticado.
4. Automatiza 2 de los casos de prueba que diseñaste en el bloque 2. Indica
   en un comentario el ID del caso que automatiza cada test.
5. Los selectores y las acciones van en las clases de página, no en los
   tests.
6. Ejecuta las pruebas con el trace activado y guarda el archivo
   `trace.zip` de una ejecución.

### Commits obligatorios

Haz commit en estos momentos, con estos mensajes:

| Momento                                | Mensaje del commit            |
| -------------------------------------- | ----------------------------- |
| Al terminar la estructura del proyecto | `bloque3: estructura inicial` |
| A los 50 minutos del bloque            | `bloque3: avance`             |
| Al terminar                            | `bloque3: entrega final`      |

### Criterios de evaluación del bloque 3

| Tarea | Criterio                                                                                  |
| ----- | ----------------------------------------------------------------------------------------- |
| 3.1   | Proyecto creado con `npm init playwright@latest`.                                         |
| 3.1   | `baseURL` de la aplicación configurada en `playwright.config.ts`.                         |
| 3.2   | Estructura con `pages/` (clases de página), `fixtures/` (fixtures) y `tests/` (pruebas).  |
| 3.3   | Fixture de usuario implementado.                                                          |
| 3.3   | Fixture de inicio de sesión con `auto`: los tests empiezan con el cliente ya autenticado. |
| 3.4   | Dos casos del bloque 2 automatizados, cada test con el ID de su caso en un comentario.    |
| 3.5   | Selectores y acciones en las clases de página; los tests no los contienen.                |
| 3.6   | Pruebas ejecutadas con el trace activado y `trace.zip` de una ejecución guardado.         |
| Git   | Repositorio nuevo y público en GitHub con los tres commits y sus mensajes exactos.        |

## 6. Qué debes entregar

- [ ] La hoja del bloque 1 resuelta.
- [ ] Un archivo `bloque2.md` en el repositorio con las preguntas al Product
      Owner, los casos de prueba y los reportes de errores.
- [ ] Una carpeta `evidencias/` con las capturas de los errores reportados.
- [ ] El proyecto del bloque 3 con los tres commits y el archivo `trace.zip`
      de una ejecución.
- [ ] El enlace al repositorio, enviado a [completar: canal o correo de
      entrega].

## 7. Notas de la transcripción

- El enunciado dice "El parcial tiene cuatro bloques", pero la tabla de
  pesos y el contenido solo tienen tres (1, 2 y 3). Los tiempos suman
  180 min (3 horas) y los pesos, 100 %.
- El canal o correo de entrega viene sin completar en el PDF original.
