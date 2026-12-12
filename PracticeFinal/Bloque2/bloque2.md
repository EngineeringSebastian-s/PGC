# Bloque 2. Exploración y diseño de casos de prueba

La historia de usuario HU-07 se probó en la versión con errores de Toolshop.
Cada criterio de aceptación se recorrió primero a mano y después se repitió en
la versión normal, que es la misma aplicación sin los errores sembrados. Cuando
las dos versiones se comportan distinto, el resultado esperado es el de la
versión normal, hasta que el Product Owner confirme otra cosa.

Los ocho casos de prueba están automatizados con Playwright en esta misma
carpeta, y cada ejecución guarda capturas y video de lo que pasó. En la versión
normal la suite pasa completa (12 de 12 pruebas, incluida la preparación de la
cuenta). En la versión con errores fallan siete de los ocho casos; como las
mismas pruebas pasan en la versión normal, cada falla apunta a un error de la
aplicación.

**Tabla 1.** Entorno de prueba.

| Elemento | Valor |
|---|---|
| Aplicación bajo prueba | Toolshop, versión con errores: <https://with-bugs.practicesoftwaretesting.com> |
| Versión de referencia | Toolshop, versión normal: <https://practicesoftwaretesting.com> |
| Navegador | Chromium de Playwright 1.66.0, ventana de 1440 × 900 px, interfaz en inglés |
| Usuario | Cliente registrado creado para el parcial, con datos ficticios |
| Fecha de la ejecución | 12 de diciembre de 2026 |
| Evidencias | `evidencias/con-errores/` (capturas y carpeta `videos/`) y `evidencias/normal/` (la misma ejecución en la versión de referencia) |

## Tarea 1. Preguntas al Product Owner

Los siete criterios dicen qué debe poder hacer el cliente, pero ninguno fija la
regla con la que se decide si un resultado es correcto. Mientras el Product
Owner responde, los casos se diseñaron con los supuestos de la última columna,
tomados de lo que hace la versión normal.

**Tabla 2.** Preguntas al Product Owner por criterio de aceptación.

| CA | Qué falta definir | Preguntas | Supuesto para los casos |
|---|---|---|---|
| CA-1 | No dice en qué sentido se ordena ni si el filtro es un rango o solo un precio máximo. | ¿El orden por precio debe ofrecerse de menor a mayor y de mayor a menor? ¿El filtro tiene precio mínimo y máximo? ¿Un producto que cuesta exactamente el máximo aparece en el resultado? ¿Qué ve el cliente si ningún producto cae en el rango? | Orden en los dos sentidos. Filtro por rango, con los extremos incluidos. |
| CA-2 | No dice cómo se elige la cantidad ni qué pasa con un producto agotado. | ¿La cantidad se cambia con los botones + y −, escribiéndola o de las dos formas? ¿La cantidad inicial es 1? ¿Un producto sin existencias se muestra? ¿Se puede agregar? | Las dos formas, con cantidad inicial 1. El producto agotado se muestra con el aviso "Out of stock" y no se puede agregar. |
| CA-3 | No dice qué forma tiene la confirmación ni cuál es su texto. | ¿La confirmación es un aviso emergente, un mensaje fijo o una ventana? ¿Qué texto muestra? ¿Qué debe ver el cliente si el producto no se pudo agregar? | Aviso emergente con el texto "Product added to shopping cart.". |
| CA-4 | "Refleja los productos agregados" puede contar unidades o productos distintos, y no dice qué pasa al agregar otra vez un producto que ya está en el carrito. | ¿El número del ícono cuenta unidades o productos distintos? Si el cliente agrega 2 unidades y luego 3 del mismo producto, ¿el carrito queda con 5 o con 3? ¿El ícono cambia al eliminar productos o al cambiar cantidades dentro del carrito? | Cuenta unidades, y las cantidades del mismo producto se suman (2 + 3 = 5). |
| CA-5 | "Su precio" puede ser el precio unitario, el subtotal de la línea o ambos. No menciona impuestos ni envío. | ¿Cada línea muestra el precio unitario y el subtotal (precio × cantidad)? ¿El total incluye impuestos o envío? ¿Con cuántos decimales se muestran los montos? | Cada línea muestra precio unitario, cantidad y subtotal. El total es la suma de los subtotales, en dólares y con dos decimales. |
| CA-6 | No dice si se pide confirmación ni qué pasa con el total y el ícono después de eliminar. | ¿Se pide confirmación antes de eliminar? ¿Se puede deshacer? ¿Dejar la cantidad en 0 equivale a eliminar el producto? | Se elimina con el botón X, sin confirmación. La línea desaparece y el total y el ícono se recalculan. |
| CA-7 | "Límite razonable" no tiene un número. Tampoco dice si el límite es por producto o por carrito, si depende de las existencias ni qué ve el cliente al superarlo. | ¿Cuál es la cantidad máxima por producto y cuál la mínima? ¿El límite es el mismo en la página del producto y en el carrito? Si el cliente escribe un número mayor, ¿la cantidad se ajusta al máximo con un mensaje o se rechaza? ¿Y si escribe 0 o un número negativo? | De 1 a 99 unidades por producto, igual en la página del producto y en el carrito. Por encima de 99 la cantidad queda en 99 con el mensaje "You can order at most 99 of this product."; por debajo de 1 queda en 1. |

El CA-7 es el que más depende de la respuesta. Sin un número acordado ningún
valor alto se puede marcar como fallido, y en la versión con errores el carrito
pone un tope de 10 que no coincide con el de la página del producto (BUG-09).

## Tarea 2. Casos de prueba

Ocho casos cubren los siete criterios; seis son positivos y dos negativos (CP-04
y CP-08). La mayoría recorre un caso de uso de la historia, como agregar un
producto o quitarlo del carrito. CP-02 y CP-04 aplican partición de equivalencia
(precios dentro y fuera del filtro, productos con y sin existencias), y CP-08
aplica valores límite con 0 y 100, que quedan justo fuera del rango supuesto de
1 a 99.

En todos los casos el cliente ya inició sesión con su cuenta y el carrito
empieza vacío.

**Tabla 3.** Criterios de aceptación y casos que los cubren.

| N.º | Criterio de aceptación | Cubierto por (ID de caso) |
|---|---|---|
| 1 | El listado de productos se puede ordenar y filtrar por precio para encontrar lo que se busca. | CP-01, CP-02 |
| 2 | Desde la página de un producto, el cliente puede elegir la cantidad y agregarlo al carrito. | CP-03, CP-04 |
| 3 | Al agregar un producto, el sistema confirma la acción al cliente. | CP-05 |
| 4 | El ícono del carrito refleja los productos agregados. | CP-03, CP-05, CP-07 |
| 5 | El carrito muestra cada producto con su precio y el total de la compra. | CP-06 |
| 6 | El cliente puede eliminar productos del carrito. | CP-07 |
| 7 | La cantidad de un producto no puede superar un límite razonable. | CP-08 |

**Tabla 4.** Resumen de los casos y su estado en la versión con errores.

| ID | Título | Criterios | Tipo | Técnica | Estado | Errores |
|---|---|---|---|---|---|---|
| CP-01 | Ordenar el listado por precio de menor a mayor | CA-1 | Positivo | Casos de uso | Fallido | BUG-01 |
| CP-02 | Filtrar el listado con un precio máximo de $20 | CA-1 | Positivo | Partición de equivalencia | Fallido | BUG-02 |
| CP-03 | Elegir la cantidad con los botones y agregar el producto | CA-2, CA-4 | Positivo | Casos de uso | Fallido | BUG-03, BUG-04 |
| CP-04 | Intentar agregar un producto agotado | CA-2 | Negativo | Partición de equivalencia | Aprobado | Ninguno |
| CP-05 | Confirmación y contador del carrito al agregar | CA-3, CA-4 | Positivo | Casos de uso | Fallido | BUG-05, BUG-06 |
| CP-06 | El carrito muestra el precio de cada producto y el total | CA-5 | Positivo | Casos de uso | Fallido | BUG-07 |
| CP-07 | Eliminar un producto del carrito | CA-6, CA-4 | Positivo | Casos de uso | Fallido | BUG-08 |
| CP-08 | Cantidades fuera del límite en el producto y en el carrito | CA-7 | Negativo | Valores límite | Fallido | BUG-09, BUG-10 |

### CP-01. Ordenar el listado por precio de menor a mayor

| Campo | Detalle |
|---|---|
| ID | CP-01 |
| Título | Ordenar el listado por precio de menor a mayor |
| Módulo | Listado de productos |
| Tipo | Funcional, positivo |
| Técnica | Casos de uso: el cliente ordena el listado para encontrar lo más económico |
| Trazabilidad | CA-1 |

#### Precondiciones

1. El cliente está en la página de inicio, que muestra el listado de productos.

#### Datos de prueba

| Dato | Valor |
|---|---|
| Opción de orden | Price (Low - High) |

#### Pasos

| N.º | Acción | Resultado esperado |
|---|---|---|
| 1 | Abrir la página de inicio. | Se ve el listado de productos con su precio. |
| 2 | En "Sort", elegir "Price (Low - High)". | El listado se recarga. |
| 3 | Leer los precios de la primera página, de izquierda a derecha y de arriba abajo. | Cada precio es menor o igual que el siguiente. |

#### Resultado esperado

El listado queda ordenado de menor a mayor precio.

#### Resultado obtenido

El listado queda de mayor a menor. Empieza con Cordless Drill 20V
($125.23), Cordless Drill 18V ($119.24) y Random Orbit Sander ($100.79). En el
trace se ve que la aplicación pide los productos con `sort=price,desc`.

**Estado:** Fallido (BUG-01). **Evidencia:**
[captura](evidencias/con-errores/CP-01_orden-por-precio.jpg) ·
[video](evidencias/con-errores/videos/CP-01.webm)

### CP-02. Filtrar el listado con un precio máximo de $20

| Campo | Detalle |
|---|---|
| ID | CP-02 |
| Título | Filtrar el listado con un precio máximo de $20 |
| Módulo | Listado de productos |
| Tipo | Funcional, positivo |
| Técnica | Partición de equivalencia: precios dentro del rango (hasta $20) y fuera de él (más de $20) |
| Trazabilidad | CA-1 |

#### Precondiciones

1. El cliente está en la página de inicio, con el filtro de precio en su rango
   por defecto.

#### Datos de prueba

| Dato | Valor |
|---|---|
| Precio mínimo | 1 |
| Precio máximo | 20 |

#### Pasos

| N.º | Acción | Resultado esperado |
|---|---|---|
| 1 | Abrir la página de inicio. | El filtro "Price Range" muestra el rango por defecto. |
| 2 | Mover el control derecho de "Price Range" hasta 20. | El filtro muestra "1 - 20" y el listado se recarga. |
| 3 | Revisar el precio de los productos listados. | Ningún precio supera $20. |

#### Resultado esperado

Solo aparecen productos que cuestan entre $1 y $20.

#### Resultado obtenido

El filtro muestra "1 - 20", pero el listado sigue incluyendo productos más
caros, como Bolt Cutters a $48.41. En el trace se ve que la petición de
productos sale con `between=price,1`, sin el valor máximo.

**Estado:** Fallido (BUG-02). **Evidencia:**
[captura](evidencias/con-errores/CP-02_filtro-precio-maximo.jpg) ·
[video](evidencias/con-errores/videos/CP-02.webm)

### CP-03. Elegir la cantidad con los botones y agregar el producto

| Campo | Detalle |
|---|---|
| ID | CP-03 |
| Título | Elegir la cantidad con los botones y agregar el producto |
| Módulo | Página del producto |
| Tipo | Funcional, positivo |
| Técnica | Casos de uso: el cliente ajusta la cantidad antes de agregar el producto |
| Trazabilidad | CA-2, CA-4 |

#### Precondiciones

1. El cliente abrió la página de Combination Pliers desde el listado.

#### Datos de prueba

| Dato | Valor |
|---|---|
| Producto | Combination Pliers ($14.15) |
| Botón + | 2 pulsaciones |
| Botón − | 1 pulsación |

#### Pasos

| N.º | Acción | Resultado esperado |
|---|---|---|
| 1 | Revisar la cantidad inicial. | La cantidad es 1. |
| 2 | Pulsar + dos veces. | La cantidad pasa a 3. |
| 3 | Pulsar − una vez. | La cantidad pasa a 2. |
| 4 | Revisar los botones "Add to cart" y "Add to favourites". | Los dos botones se ven completos, uno al lado del otro. |
| 5 | Pulsar "Add to cart". | El ícono del carrito muestra 2. |

#### Resultado esperado

Los botones + y − cambian la cantidad, y el producto entra al carrito con 2
unidades.

#### Resultado obtenido

La cantidad se queda en 1 con los dos botones. "Add to cart" y "Add to
favourites" se montan 50 px uno sobre el otro, y "Add to favourites" tapa parte
del texto "Add to cart". Después de agregar, el ícono del carrito muestra 1.
Escribir la cantidad en el campo sí funciona: CP-05 y CP-08 la escriben y el
producto se agrega con esa cantidad.

**Estado:** Fallido (BUG-03 y BUG-04). **Evidencia:**
[cantidad](evidencias/con-errores/CP-03_botones-de-cantidad.jpg) ·
[botones](evidencias/con-errores/CP-03_botones-agregar-y-favoritos.jpg) ·
[video](evidencias/con-errores/videos/CP-03.webm)

### CP-04. Intentar agregar un producto agotado

| Campo | Detalle |
|---|---|
| ID | CP-04 |
| Título | Intentar agregar un producto agotado |
| Módulo | Página del producto |
| Tipo | Funcional, negativo |
| Técnica | Partición de equivalencia: clase de productos sin existencias |
| Trazabilidad | CA-2 |

#### Precondiciones

1. Long Nose Pliers no tiene existencias.

#### Datos de prueba

| Dato | Valor |
|---|---|
| Producto | Long Nose Pliers |

#### Pasos

| N.º | Acción | Resultado esperado |
|---|---|---|
| 1 | Desde el listado, abrir Long Nose Pliers. | Se abre la página del producto. |
| 2 | Revisar el aviso de existencias. | Aparece "Out of stock". |
| 3 | Intentar cambiar la cantidad y pulsar "Add to cart". | El campo de cantidad y el botón están deshabilitados. |

#### Resultado esperado

El cliente no puede agregar al carrito un producto agotado.

#### Resultado obtenido

Igual al esperado: aparece "Out of stock" y el campo de cantidad y el botón "Add
to cart" están deshabilitados.

**Estado:** Aprobado. **Evidencia:**
[captura](evidencias/con-errores/CP-04_producto-agotado.jpg) ·
[video](evidencias/con-errores/videos/CP-04.webm)

### CP-05. Confirmación y contador del carrito al agregar

| Campo | Detalle |
|---|---|
| ID | CP-05 |
| Título | Confirmación y contador del carrito al agregar |
| Módulo | Página del producto y encabezado |
| Tipo | Funcional, positivo |
| Técnica | Casos de uso: el cliente agrega dos veces el mismo producto |
| Trazabilidad | CA-3, CA-4 |

#### Precondiciones

1. El cliente abrió la página de Combination Pliers desde el listado.

#### Datos de prueba

| Dato | Valor |
|---|---|
| Producto | Combination Pliers ($14.15) |
| Primera cantidad | 2 |
| Segunda cantidad | 3 |

#### Pasos

| N.º | Acción | Resultado esperado |
|---|---|---|
| 1 | Escribir 2 en la cantidad y pulsar "Add to cart". | Aparece el aviso "Product added to shopping cart.". |
| 2 | Revisar el ícono del carrito. | Muestra 2. |
| 3 | Escribir 3 en la cantidad y pulsar "Add to cart". | El producto se agrega de nuevo. |
| 4 | Revisar el ícono del carrito. | Muestra 5. |

#### Resultado esperado

El cliente ve la confirmación al agregar, y el ícono acumula las unidades del
mismo producto (2 + 3 = 5).

#### Resultado obtenido

Al agregar aparece el aviso "Oeps, something went wrong.", aunque el producto sí
entra al carrito: el ícono pasa a 2. Al agregar 3 unidades más, el ícono muestra
3 en lugar de 5.

**Estado:** Fallido (BUG-05 y BUG-06). **Evidencia:**
[aviso](evidencias/con-errores/CP-05_aviso-al-agregar.jpg) ·
[contador](evidencias/con-errores/CP-05_contador-al-repetir-producto.jpg) ·
[video](evidencias/con-errores/videos/CP-05.webm)

### CP-06. El carrito muestra el precio de cada producto y el total

| Campo | Detalle |
|---|---|
| ID | CP-06 |
| Título | El carrito muestra el precio de cada producto y el total |
| Módulo | Carrito |
| Tipo | Funcional, positivo |
| Técnica | Casos de uso: el cliente revisa el carrito antes de pagar |
| Trazabilidad | CA-5 |

#### Precondiciones

1. El cliente agregó 3 unidades de Combination Pliers y 1 de Pliers desde la
   página de cada producto.

#### Datos de prueba

| Producto | Precio | Cantidad | Subtotal esperado |
|---|---|---|---|
| Combination Pliers | $14.15 | 3 | $42.45 |
| Pliers | $12.01 | 1 | $12.01 |
| Total esperado | | | $54.46 |

#### Pasos

| N.º | Acción | Resultado esperado |
|---|---|---|
| 1 | Abrir el carrito desde el ícono. | Se ven las dos líneas. |
| 2 | Revisar precio, cantidad y subtotal de Combination Pliers. | $14.15, 3 y $42.45. |
| 3 | Revisar precio, cantidad y subtotal de Pliers. | $12.01, 1 y $12.01. |
| 4 | Revisar el total del carrito. | $54.46. |

#### Resultado esperado

Cada línea muestra su precio, su cantidad y su subtotal, y el total es la suma
de los subtotales.

#### Resultado obtenido

Los precios, las cantidades y el total
($54.46) son correctos, pero el subtotal de las dos líneas aparece como $00.00.

**Estado:** Fallido (BUG-07). **Evidencia:**
[captura](evidencias/con-errores/CP-06_precios-y-totales.jpg) ·
[video](evidencias/con-errores/videos/CP-06.webm)

### CP-07. Eliminar un producto del carrito

| Campo | Detalle |
|---|---|
| ID | CP-07 |
| Título | Eliminar un producto del carrito |
| Módulo | Carrito |
| Tipo | Funcional, positivo |
| Técnica | Casos de uso: el cliente se arrepiente de un producto y lo quita |
| Trazabilidad | CA-6, CA-4 |

#### Precondiciones

1. El carrito tiene 3 unidades de Combination Pliers y 1 de Pliers, como en
   CP-06.

#### Datos de prueba

| Dato | Valor |
|---|---|
| Producto que se elimina | Pliers ($12.01, 1 unidad) |

#### Pasos

| N.º | Acción | Resultado esperado |
|---|---|---|
| 1 | Abrir el carrito. | Se ven Combination Pliers y Pliers, con total de $54.46. |
| 2 | Pulsar la X roja de la línea de Pliers. | La línea de Pliers desaparece. |
| 3 | Revisar el carrito. | Queda solo Combination Pliers y el total es $42.45. |
| 4 | Revisar el ícono del carrito. | Muestra 3. |

#### Resultado esperado

Pliers sale del carrito, y el total y el ícono se recalculan.

#### Resultado obtenido

La X no hace nada. Pliers sigue en el carrito, el total sigue en $54.46 y el
ícono en 4.

**Estado:** Fallido (BUG-08). **Evidencia:**
[captura](evidencias/con-errores/CP-07_producto-eliminado.jpg) ·
[video](evidencias/con-errores/videos/CP-07.webm)

### CP-08. Cantidades fuera del límite en el producto y en el carrito

| Campo | Detalle |
|---|---|
| ID | CP-08 |
| Título | Cantidades fuera del límite en el producto y en el carrito |
| Módulo | Página del producto y carrito |
| Tipo | Funcional, negativo |
| Técnica | Valores límite sobre el rango supuesto de 1 a 99: 100 (máximo + 1) y 0 (mínimo − 1) |
| Trazabilidad | CA-7 |

#### Precondiciones

1. El cliente abrió la página de Pliers desde el listado.

#### Datos de prueba

| Dato | Valor |
|---|---|
| Producto | Pliers ($12.01) |
| Cantidad en la página del producto | 100 |
| Cantidades en el carrito | 100 y después 0 |

#### Pasos

| N.º | Acción | Resultado esperado |
|---|---|---|
| 1 | En la página de Pliers, escribir 100 y pulsar "Add to cart". | Aparece "You can order at most 99 of this product." y la cantidad queda en 99. |
| 2 | Abrir el carrito, escribir 100 en la cantidad de Pliers y salir del campo. | La cantidad queda en 99. |
| 3 | Escribir 0 en la cantidad de Pliers y salir del campo. | La cantidad queda en 1 y el total es $12.01. |

#### Resultado esperado

La cantidad se mantiene entre 1 y 99, tanto en la página del producto como en el
carrito.

#### Resultado obtenido

En la página del producto el límite funciona como se espera (paso 1). En el
carrito, 100 se convierte en 10 sin ningún mensaje y el total pasa a $120.10.
Con 0, Pliers se queda en el carrito con cantidad 0, el total queda en $0.00 y
el botón "Proceed to checkout" sigue visible.

**Estado:** Fallido (BUG-09 y BUG-10). **Evidencia:**
[límite en el producto](evidencias/con-errores/CP-08_limite-en-el-producto.jpg)
· [límite en el carrito](evidencias/con-errores/CP-08_limite-en-el-carrito.jpg)
· [cantidad 0](evidencias/con-errores/CP-08_cantidad-cero-en-el-carrito.jpg) ·
[video](evidencias/con-errores/videos/CP-08.webm)

## Tarea 3. Reporte de errores

BUG-01 a BUG-10 salen de los casos de la HU-07. BUG-11 a BUG-14 aparecieron
durante la exploración, fuera de la historia; los tres primeros quedaron
automatizados como EXP-01 a EXP-03 para repetirlos en cada ejecución. Todos se
reproducen en el entorno de la tabla 1, después de iniciar sesión.

La severidad mide el efecto sobre el cliente. Un error es de severidad alta
cuando le impide hacer algo que pide la historia o le deja el carrito con
cantidades o montos equivocados; media, cuando puede lograrlo por otro camino o
el error lo confunde sin cambiar lo que compra; y baja, cuando solo afecta
textos o imágenes.

**Tabla 5.** Resumen de los errores reportados.

| ID | Título | Criterio | Detectado por | Severidad |
|---|---|---|---|---|
| BUG-01 | "Price (Low - High)" ordena de mayor a menor | CA-1 | CP-01 | Media |
| BUG-02 | El filtro de precio no aplica el máximo | CA-1 | CP-02 | Alta |
| BUG-03 | Los botones + y − no cambian la cantidad | CA-2 | CP-03 | Media |
| BUG-04 | "Add to cart" y "Add to favourites" se tapan | CA-2 | CP-03 | Media |
| BUG-05 | Al agregar un producto aparece "Oeps, something went wrong." | CA-3 | CP-05 | Media |
| BUG-06 | El ícono del carrito no suma al agregar otra vez el mismo producto | CA-4 | CP-05 | Alta |
| BUG-07 | El subtotal de cada línea del carrito es $00.00 | CA-5 | CP-06 | Media |
| BUG-08 | La X del carrito no elimina el producto | CA-6 | CP-07 | Alta |
| BUG-09 | En el carrito, una cantidad de 100 se cambia a 10 sin aviso | CA-7 | CP-08 | Alta |
| BUG-10 | El carrito acepta la cantidad 0 y deja el total en $0.00 | CA-7 | CP-08 | Alta |
| BUG-11 | Errores de ortografía en textos de la interfaz | Fuera de la HU-07 | EXP-01 | Baja |
| BUG-12 | El enlace "Home" lleva a la página de contacto | Fuera de la HU-07 | EXP-02 | Media |
| BUG-13 | El menú del usuario muestra "User Data not found" | Fuera de la HU-07 | EXP-03 | Baja |
| BUG-14 | El logo de la barra superior no carga | Fuera de la HU-07 | Exploración | Baja |

### BUG-01. "Price (Low - High)" ordena de mayor a menor

| Campo | Detalle |
|---|---|
| Criterio | CA-1 |
| Detectado por | CP-01 |
| Severidad | Media. El cliente consigue el orden que busca si elige la opción contraria. |

#### Pasos para reproducir

1. Iniciar sesión y abrir la página de inicio.
2. En "Sort", elegir "Price (Low - High)".
3. Revisar los precios del listado.

#### Resultado esperado

Los productos quedan ordenados de menor a mayor precio.

#### Resultado obtenido

Quedan de mayor a menor: Cordless Drill 20V
($125.23), Cordless Drill 18V ($119.24) y Random Orbit Sander ($100.79). La
petición de productos sale con `sort=price,desc`.

#### Captura

![Listado ordenado de mayor a menor con la opción Price (Low - High)](evidencias/con-errores/CP-01_orden-por-precio.jpg)

Video: [CP-01.webm](evidencias/con-errores/videos/CP-01.webm)

### BUG-02. El filtro de precio no aplica el máximo

| Campo | Detalle |
|---|---|
| Criterio | CA-1 |
| Detectado por | CP-02 |
| Severidad | Alta. El cliente no puede acotar el listado por precio. |

#### Pasos para reproducir

1. Iniciar sesión y abrir la página de inicio.
2. Mover el control derecho de "Price Range" hasta 20.
3. Revisar los precios del listado.

#### Resultado esperado

Solo aparecen productos de $1 a $20.

#### Resultado obtenido

El filtro muestra "1 - 20", pero aparecen productos más caros, como Bolt Cutters
($48.41). La petición de productos sale con `between=price,1`, sin el valor
máximo.

#### Captura

![Filtro en 1 - 20 con Bolt Cutters a $48.41 en el listado](evidencias/con-errores/CP-02_filtro-precio-maximo.jpg)

Video: [CP-02.webm](evidencias/con-errores/videos/CP-02.webm)

### BUG-03. Los botones + y − no cambian la cantidad

| Campo | Detalle |
|---|---|
| Criterio | CA-2 |
| Detectado por | CP-03 |
| Severidad | Media. La cantidad se puede escribir directamente en el campo. |

#### Pasos para reproducir

1. Iniciar sesión y abrir Combination Pliers desde el listado.
2. Pulsar + dos veces.
3. Pulsar − una vez.

#### Resultado esperado

La cantidad pasa de 1 a 3 y después a 2.

#### Resultado obtenido

La cantidad se queda en 1. Si el cliente pulsa "Add to cart", agrega una sola
unidad.

#### Captura

![Cantidad en 1 después de pulsar + dos veces y − una vez](evidencias/con-errores/CP-03_botones-de-cantidad.jpg)

Video: [CP-03.webm](evidencias/con-errores/videos/CP-03.webm)

### BUG-04. "Add to cart" y "Add to favourites" se tapan

| Campo | Detalle |
|---|---|
| Criterio | CA-2 |
| Detectado por | CP-03 |
| Severidad | Media. Un clic en la zona compartida puede activar el botón que el cliente no quería. |

#### Pasos para reproducir

1. Iniciar sesión y abrir Combination Pliers desde el listado.
2. Observar los botones que están debajo de la cantidad.

#### Resultado esperado

Los dos botones se ven completos, uno al lado del otro, como en la versión
normal.

#### Resultado obtenido

Los botones se superponen 50 px. En la página recién abierta, "Add to
favourites" tapa parte del texto de "Add to cart"; después de agregar el
producto, "Add to cart" queda encima y tapa la "A" de "Add to favourites"
(captura de CP-05).

#### Captura

![Add to favourites tapando parte de Add to cart](evidencias/con-errores/CP-03_botones-agregar-y-favoritos.jpg)

Comparación con la versión normal:
[CP-03_botones-agregar-y-favoritos.jpg](evidencias/normal/CP-03_botones-agregar-y-favoritos.jpg).
Video: [CP-03.webm](evidencias/con-errores/videos/CP-03.webm)

### BUG-05. Al agregar un producto aparece "Oeps, something went wrong."

| Campo | Detalle |
|---|---|
| Criterio | CA-3 |
| Detectado por | CP-05 |
| Severidad | Media. El producto sí se agrega, pero el cliente cree que falló y puede volver a agregarlo. |

#### Pasos para reproducir

1. Iniciar sesión y abrir Combination Pliers desde el listado.
2. Escribir 2 en la cantidad y pulsar "Add to cart".

#### Resultado esperado

Un aviso de confirmación con el texto "Product added to shopping cart.".

#### Resultado obtenido

Aparece un aviso rojo con el texto "Oeps, something went wrong.". El producto sí
entra al carrito: el ícono pasa a 2.

#### Captura

![Aviso de error después de agregar el producto al carrito](evidencias/con-errores/CP-05_aviso-al-agregar.jpg)

Video: [CP-05.webm](evidencias/con-errores/videos/CP-05.webm)

### BUG-06. El ícono del carrito no suma al agregar otra vez el mismo producto

| Campo | Detalle |
|---|---|
| Criterio | CA-4 |
| Detectado por | CP-05 |
| Severidad | Alta. El carrito refleja menos unidades de las que el cliente agregó. |

#### Pasos para reproducir

1. Iniciar sesión y abrir Combination Pliers desde el listado.
2. Escribir 2 en la cantidad y pulsar "Add to cart".
3. Escribir 3 en la cantidad y pulsar "Add to cart".
4. Revisar el ícono del carrito.

#### Resultado esperado

El ícono muestra 5 (2 + 3).

#### Resultado obtenido

El ícono muestra 3, la última cantidad agregada. Con productos distintos el
ícono sí suma: en CP-06 y CP-07 llega a 4 con 3 Combination Pliers y 1 Pliers.

#### Captura

![Ícono del carrito en 3 después de agregar 2 y luego 3 unidades](evidencias/con-errores/CP-05_contador-al-repetir-producto.jpg)

Video: [CP-05.webm](evidencias/con-errores/videos/CP-05.webm)

### BUG-07. El subtotal de cada línea del carrito es $00.00

| Campo | Detalle |
|---|---|
| Criterio | CA-5 |
| Detectado por | CP-06 |
| Severidad | Media. El total del carrito sí es correcto. |

#### Pasos para reproducir

1. Iniciar sesión y agregar 3 unidades de Combination Pliers y 1 de Pliers.
2. Abrir el carrito.

#### Resultado esperado

Subtotales de $42.45 y $12.01, y total de $54.46.

#### Resultado obtenido

Las dos líneas muestran
$00.00 en la columna "Total". El total del carrito sí es $54.46.

#### Captura

![Carrito con subtotales en $00.00 y total de $54.46](evidencias/con-errores/CP-06_precios-y-totales.jpg)

Video: [CP-06.webm](evidencias/con-errores/videos/CP-06.webm)

### BUG-08. La X del carrito no elimina el producto

| Campo | Detalle |
|---|---|
| Criterio | CA-6 |
| Detectado por | CP-07 |
| Severidad | Alta. El cliente no puede quitar productos del carrito. |

#### Pasos para reproducir

1. Iniciar sesión y agregar 3 unidades de Combination Pliers y 1 de Pliers.
2. Abrir el carrito.
3. Pulsar la X roja de la línea de Pliers.

#### Resultado esperado

Pliers desaparece del carrito, el total baja a $42.45 y el ícono muestra 3.

#### Resultado obtenido

No pasa nada. Pliers sigue en el carrito, el total sigue en $54.46 y el ícono en
4.

#### Captura

![Línea de Pliers todavía en el carrito después de pulsar la X](evidencias/con-errores/CP-07_producto-eliminado.jpg)

Video: [CP-07.webm](evidencias/con-errores/videos/CP-07.webm)

### BUG-09. En el carrito, una cantidad de 100 se cambia a 10 sin aviso

| Campo | Detalle |
|---|---|
| Criterio | CA-7 |
| Detectado por | CP-08 |
| Severidad | Alta. El carrito queda con una cantidad distinta de la que el cliente escribió, sin explicación, y el tope no coincide con el de la página del producto (99). |

#### Pasos para reproducir

1. Iniciar sesión y agregar Pliers al carrito.
2. Abrir el carrito.
3. Escribir 100 en la cantidad de Pliers y salir del campo.

#### Resultado esperado

La cantidad queda en 99 y aparece el mensaje "You can order at most 99 of this
product.", igual que en la página del producto.

#### Resultado obtenido

La cantidad queda en 10, sin ningún mensaje, y el total pasa a $120.10.

#### Captura

![Cantidad de Pliers en 10 después de escribir 100 en el carrito](evidencias/con-errores/CP-08_limite-en-el-carrito.jpg)

Video: [CP-08.webm](evidencias/con-errores/videos/CP-08.webm)

### BUG-10. El carrito acepta la cantidad 0 y deja el total en $0.00

| Campo | Detalle |
|---|---|
| Criterio | CA-7 |
| Detectado por | CP-08 |
| Severidad | Alta. El carrito queda con un producto en cantidad 0 y un total de $0.00, y el cliente puede seguir hacia el pago. |

#### Pasos para reproducir

1. Iniciar sesión y agregar Pliers al carrito.
2. Abrir el carrito.
3. Escribir 0 en la cantidad de Pliers y salir del campo.

#### Resultado esperado

La cantidad vuelve a 1 y el total es $12.01. Si el Product Owner decide que 0
significa eliminar, Pliers sale del carrito.

#### Resultado obtenido

La cantidad queda en 0, Pliers sigue en el carrito, el total es $0.00 y el botón
"Proceed to checkout" sigue visible.

#### Captura

![Pliers con cantidad 0 y total de $0.00 en el carrito](evidencias/con-errores/CP-08_cantidad-cero-en-el-carrito.jpg)

Video: [CP-08.webm](evidencias/con-errores/videos/CP-08.webm)

### BUG-11. Errores de ortografía en textos de la interfaz

| Campo | Detalle |
|---|---|
| Criterio | Fuera de la HU-07 |
| Detectado por | EXP-01, y la exploración de la página de contacto |
| Severidad | Baja. Los textos se entienden y no cambian el funcionamiento. |

#### Pasos para reproducir

1. Iniciar sesión y abrir la página de inicio.
2. Leer el título del orden, el botón de búsqueda y el menú superior.
3. Abrir Combination Pliers y leer el título que está debajo de la descripción.
4. Abrir la página de contacto y leer el campo del mensaje.

#### Resultado esperado y obtenido

| Lugar | Esperado | Obtenido |
|---|---|---|
| Título del orden en el listado | Sort | Sorth |
| Botón de búsqueda | Search | Serch |
| Menú superior | Contact | Contakt |
| Página del producto | Related products | Reltded products |
| Campo del mensaje en la página de contacto | Message | Massage |

#### Captura

![Sorth, Serch y Contakt resaltados en el listado](evidencias/con-errores/EXP-01_textos-del-listado.jpg)

Otras capturas:
[Reltded products](evidencias/con-errores/EXP-01_texto-productos-relacionados.jpg)
·
[Massage en la página de contacto](evidencias/con-errores/EXP-02_enlace-home.jpg).
Video: [EXP-01.webm](evidencias/con-errores/videos/EXP-01.webm)

### BUG-12. El enlace "Home" lleva a la página de contacto

| Campo | Detalle |
|---|---|
| Criterio | Fuera de la HU-07 |
| Detectado por | EXP-02 |
| Severidad | Media. El enlace principal para volver al listado no funciona. |

#### Pasos para reproducir

1. Iniciar sesión. La aplicación queda en "My account".
2. Pulsar "Home" en el menú superior.

#### Resultado esperado

Se abre el listado de productos.

#### Resultado obtenido

Se abre el formulario de contacto (`/#/contact`) y no aparece ningún producto.

#### Captura

![Formulario de contacto abierto desde el enlace Home](evidencias/con-errores/EXP-02_enlace-home.jpg)

Video: [EXP-02.webm](evidencias/con-errores/videos/EXP-02.webm)

### BUG-13. El menú del usuario muestra "User Data not found"

| Campo | Detalle |
|---|---|
| Criterio | Fuera de la HU-07 |
| Detectado por | EXP-03 |
| Severidad | Baja. El error está en el texto que muestra el menú. |

#### Pasos para reproducir

1. Iniciar sesión.
2. Revisar el menú del usuario, a la derecha de la barra superior.

#### Resultado esperado

El menú muestra el nombre del cliente, "Parcial Bloque".

#### Resultado obtenido

El menú muestra "User Data not found". La aplicación sí tiene el nombre, porque
la página de contacto saluda con "Hello Parcial Bloque" (captura de BUG-12).

#### Captura

![Menú del usuario con el texto User Data not found](evidencias/con-errores/EXP-03_menu-de-usuario.jpg)

Video: [EXP-03.webm](evidencias/con-errores/videos/EXP-03.webm)

### BUG-14. El logo de la barra superior no carga

| Campo | Detalle |
|---|---|
| Criterio | Fuera de la HU-07 |
| Detectado por | Exploración; se ve en todas las capturas de la versión con errores |
| Severidad | Baja. El logo no cumple ninguna función de la historia. |

#### Pasos para reproducir

1. Abrir la página de inicio.
2. Mirar la esquina superior izquierda.

#### Resultado esperado

El logo de Toolshop, como en la versión normal.

#### Resultado obtenido

Un ícono de imagen rota. La página pide `broken.png` y el servidor responde 404,
como se ve en el trace de EXP-01. El ícono que acompaña al título "Search"
también aparece roto.

#### Captura

![Ícono de imagen rota en lugar del logo, arriba a la izquierda](evidencias/con-errores/EXP-01_textos-del-listado.jpg)

Comparación con la versión normal:
[EXP-01_textos-del-listado.jpg](evidencias/normal/EXP-01_textos-del-listado.jpg)
