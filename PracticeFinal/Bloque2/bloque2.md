# Bloque 2. Exploración y diseño de casos de prueba

[← Volver al índice](../README.md)

**HU-07:** encontrar productos y gestionar el carrito.

| Elemento | Valor |
|---|---|
| Aplicación bajo prueba | [Toolshop con errores](https://with-bugs.practicesoftwaretesting.com) |
| Referencia | [Toolshop normal](https://practicesoftwaretesting.com) |
| Entorno | Chromium (Playwright 1.66.0), 1440 × 900, interfaz en inglés, 12 de diciembre de 2026 |
| Usuario | Cliente propio creado para el parcial, con datos ficticios |

El resultado esperado se toma de la versión normal mientras el Product Owner no defina otra cosa. Los casos están automatizados ([cómo ejecutarlos](README.md)). En la ejecución registrada, la versión normal pasó 12 de 12 pruebas (incluida la preparación de la cuenta) y en la versión con errores fallaron 7 de los 8 casos.

## 1. Preguntas al Product Owner

Ningún criterio define con qué regla se decide si un resultado es correcto.

| CA | Preguntas | Supuesto usado |
|---|---|---|
| CA-1 | ¿Se ordena en ambos sentidos? ¿El filtro es un rango o solo un máximo? ¿Incluye los extremos? ¿Qué se muestra si no hay resultados? | Ambos sentidos; rango con extremos incluidos. |
| CA-2 | ¿La cantidad se cambia con botones, escribiéndola o ambas? ¿Un producto agotado se muestra? ¿Se puede agregar? | Ambas formas, inicia en 1. El agotado se muestra y no se puede agregar. |
| CA-3 | ¿Qué forma y qué texto tiene la confirmación? ¿Qué se ve si no se pudo agregar? | Aviso emergente "Product added to shopping cart.". |
| CA-4 | ¿El ícono cuenta unidades o productos distintos? Al repetir un producto, ¿las cantidades se suman? | Cuenta unidades y las suma. |
| CA-5 | ¿Cada línea muestra precio unitario y subtotal? ¿El total incluye impuestos o envío? | Precio, cantidad y subtotal; total = suma de subtotales, con dos decimales. |
| CA-6 | ¿Se pide confirmación? ¿Se puede deshacer? ¿Cantidad 0 equivale a eliminar? | Se elimina con la X, sin confirmación. |
| CA-7 | ¿Cuáles son el máximo y el mínimo? ¿Aplican igual en el producto y en el carrito? ¿Qué se muestra al superarlos? | De 1 a 99 en ambos lugares, con aviso al superar el máximo. |

## 2. Casos de prueba

En todos, el cliente tiene sesión iniciada y el carrito vacío.

| ID | Título | CA | Tipo | Técnica | Estado | Errores |
|---|---|---|---|---|---|---|
| [CP-01](#cp-01-ordenar-el-listado-por-precio-de-menor-a-mayor) | Ordenar el listado por precio de menor a mayor | 1 | Positivo | Casos de uso | Fallido | BUG-01 |
| [CP-02](#cp-02-filtrar-el-listado-con-un-precio-máximo-de-20) | Filtrar el listado con un precio máximo de $20 | 1 | Positivo | Partición de equivalencia | Fallido | BUG-02 |
| [CP-03](#cp-03-elegir-la-cantidad-con-los-botones-y-agregar-el-producto) | Elegir la cantidad con los botones y agregar el producto | 2, 4 | Positivo | Casos de uso | Fallido | BUG-03, 04 |
| [CP-04](#cp-04-intentar-agregar-un-producto-agotado) | Intentar agregar un producto agotado | 2 | Negativo | Partición de equivalencia | Aprobado | — |
| [CP-05](#cp-05-confirmación-y-contador-del-carrito-al-agregar) | Confirmación y contador del carrito al agregar | 3, 4 | Positivo | Casos de uso | Fallido | BUG-05, 06 |
| [CP-06](#cp-06-el-carrito-muestra-el-precio-de-cada-producto-y-el-total) | El carrito muestra el precio de cada producto y el total | 5 | Positivo | Casos de uso | Fallido | BUG-07 |
| [CP-07](#cp-07-eliminar-un-producto-del-carrito) | Eliminar un producto del carrito | 6, 4 | Positivo | Casos de uso | Fallido | BUG-08 |
| [CP-08](#cp-08-cantidades-fuera-del-límite-en-el-producto-y-en-el-carrito) | Cantidades fuera del límite en el producto y en el carrito | 7 | Negativo | Valores límite | Fallido | BUG-09, 10 |

### CP-01. Ordenar el listado por precio de menor a mayor

- **Precondiciones:** cliente en la página de inicio.
- **Datos:** orden "Price (Low - High)".
- **Pasos:**
  1. Abrir la página de inicio.
  2. Elegir el orden en "Sort".
  3. Leer los precios de la primera página.
- **Resultado esperado:** cada precio es menor o igual que el siguiente.

### CP-02. Filtrar el listado con un precio máximo de $20

- **Precondiciones:** filtro de precio en su rango por defecto.
- **Datos:** mínimo 1, máximo 20.
- **Pasos:**
  1. Abrir la página de inicio.
  2. Mover el control derecho de "Price Range" hasta 20.
  3. Revisar los precios del listado.
- **Resultado esperado:** solo aparecen productos de $1 a $20.

### CP-03. Elegir la cantidad con los botones y agregar el producto

- **Precondiciones:** página de Combination Pliers abierta.
- **Datos:** Combination Pliers ($14.15); + dos veces, − una vez.
- **Pasos:**
  1. Verificar que la cantidad inicial es 1.
  2. Pulsar + dos veces y − una vez.
  3. Revisar los botones "Add to cart" y "Add to favourites".
  4. Pulsar "Add to cart".
- **Resultado esperado:** la cantidad pasa a 3 y luego a 2, los botones se ven completos y el ícono del carrito muestra 2.

### CP-04. Intentar agregar un producto agotado

- **Precondiciones:** Long Nose Pliers sin existencias.
- **Datos:** Long Nose Pliers.
- **Pasos:**
  1. Abrir el producto desde el listado.
  2. Intentar cambiar la cantidad y agregarlo.
- **Resultado esperado:** se muestra "Out of stock" y la cantidad y el botón están deshabilitados.
- **Resultado obtenido:** igual al esperado. [Captura](evidencias/con-errores/CP-04_producto-agotado.jpg) · [video](evidencias/con-errores/videos/CP-04.webm)

### CP-05. Confirmación y contador del carrito al agregar

- **Precondiciones:** página de Combination Pliers abierta.
- **Datos:** primero 2 unidades, después 3.
- **Pasos:**
  1. Escribir 2 y pulsar "Add to cart".
  2. Revisar el ícono del carrito.
  3. Escribir 3 y pulsar "Add to cart".
  4. Revisar el ícono del carrito.
- **Resultado esperado:** aparece "Product added to shopping cart." y el ícono muestra 2 y después 5.

### CP-06. El carrito muestra el precio de cada producto y el total

- **Precondiciones:** carrito con 3 Combination Pliers y 1 Pliers.
- **Datos:** $14.15 × 3 = $42.45; $12.01 × 1 = $12.01; total $54.46.
- **Pasos:**
  1. Abrir el carrito desde el ícono.
  2. Revisar precio, cantidad y subtotal de cada línea.
  3. Revisar el total.
- **Resultado esperado:** los precios, cantidades, subtotales y total coinciden con los datos.

### CP-07. Eliminar un producto del carrito

- **Precondiciones:** el mismo carrito de CP-06.
- **Datos:** eliminar Pliers.
- **Pasos:**
  1. Abrir el carrito.
  2. Pulsar la X de la línea de Pliers.
- **Resultado esperado:** la línea desaparece, el total es $42.45 y el ícono muestra 3.

### CP-08. Cantidades fuera del límite en el producto y en el carrito

- **Precondiciones:** página de Pliers abierta.
- **Datos:** 100 (máximo + 1) y 0 (mínimo − 1).
- **Pasos:**
  1. Escribir 100 y pulsar "Add to cart".
  2. En el carrito, escribir 100 y salir del campo.
  3. Escribir 0 y salir del campo.
- **Resultado esperado:** en el producto aparece "You can order at most 99 of this product." y queda en 99; en el carrito queda en 99 con 100, y en 1 con 0 (total $12.01).

## 3. Reporte de errores

BUG-01 a BUG-10 salen de los casos; BUG-11 a BUG-15, de la exploración. Todos se reproducen con sesión iniciada en la versión con errores.

**Severidad:** alta si impide una función de la historia o deja cantidades o montos equivocados; media si hay otro camino o confunde al cliente; baja si solo afecta textos o imágenes.

| ID | Título | CA | Severidad |
|---|---|---|---|
| BUG-01 | "Price (Low - High)" ordena de mayor a menor | 1 | Media |
| BUG-02 | El filtro de precio no aplica el máximo | 1 | Alta |
| BUG-03 | Los botones + y − no cambian la cantidad | 2 | Media |
| BUG-04 | "Add to cart" y "Add to favourites" se superponen | 2 | Media |
| BUG-05 | Aparece un mensaje de error al agregar un producto | 3 | Media |
| BUG-06 | El ícono no suma al repetir un producto | 4 | Alta |
| BUG-07 | El subtotal de cada línea es $00.00 | 5 | Media |
| BUG-08 | La X del carrito no elimina el producto | 6 | Alta |
| BUG-09 | En el carrito, 100 se cambia a 10 sin aviso | 7 | Alta |
| BUG-10 | El carrito acepta cantidad 0 | 7 | Alta |
| BUG-11 | Errores de ortografía en la interfaz | — | Baja |
| BUG-12 | "Home" lleva a la página de contacto | — | Media |
| BUG-13 | El menú muestra "User Data not found" | — | Baja |
| BUG-14 | El logo no carga | — | Baja |
| BUG-15 | La columna de eliminar se titula "Total" | 5 | Baja |

### BUG-01. "Price (Low - High)" ordena de mayor a menor

- **Pasos:** en la página de inicio, elegir "Price (Low - High)" en "Sort".
- **Esperado:** productos de menor a mayor precio.
- **Obtenido:** de mayor a menor ($125.23, $119.24, $100.79). La petición sale con `sort=price,desc`.

![BUG-01](evidencias/con-errores/CP-01_orden-por-precio.jpg)

[Video](evidencias/con-errores/videos/CP-01.webm)

### BUG-02. El filtro de precio no aplica el máximo

- **Pasos:** en la página de inicio, mover el control derecho de "Price Range" hasta 20.
- **Esperado:** solo productos de $1 a $20.
- **Obtenido:** el filtro dice "1 - 20", pero aparecen productos más caros, como Bolt Cutters ($48.41). La petición sale con `between=price,1`, sin máximo.

![BUG-02](evidencias/con-errores/CP-02_filtro-precio-maximo.jpg)

[Video](evidencias/con-errores/videos/CP-02.webm)

### BUG-03. Los botones + y − no cambian la cantidad

- **Pasos:** abrir Combination Pliers; pulsar + dos veces y − una vez.
- **Esperado:** la cantidad pasa a 3 y luego a 2.
- **Obtenido:** se queda en 1. Escribir la cantidad sí funciona.

![BUG-03](evidencias/con-errores/CP-03_botones-de-cantidad.jpg)

[Video](evidencias/con-errores/videos/CP-03.webm)

### BUG-04. "Add to cart" y "Add to favourites" se superponen

- **Pasos:** abrir Combination Pliers y observar los botones bajo la cantidad.
- **Esperado:** dos botones completos, uno al lado del otro.
- **Obtenido:** se superponen 50 px y uno tapa parte del texto del otro.

![BUG-04](evidencias/con-errores/CP-03_botones-agregar-y-favoritos.jpg)

[Versión normal](evidencias/normal/CP-03_botones-agregar-y-favoritos.jpg) · [video](evidencias/con-errores/videos/CP-03.webm)

### BUG-05. Aparece un mensaje de error al agregar un producto

- **Pasos:** abrir Combination Pliers, escribir 2 y pulsar "Add to cart".
- **Esperado:** "Product added to shopping cart.".
- **Obtenido:** aviso rojo "Oeps, something went wrong.", aunque el producto sí se agrega.

![BUG-05](evidencias/con-errores/CP-05_aviso-al-agregar.jpg)

[Video](evidencias/con-errores/videos/CP-05.webm)

### BUG-06. El ícono del carrito no suma al repetir un producto

- **Pasos:** agregar 2 Combination Pliers y después 3 más.
- **Esperado:** el ícono muestra 5.
- **Obtenido:** muestra 3, la última cantidad. Con productos distintos sí suma.

![BUG-06](evidencias/con-errores/CP-05_contador-al-repetir-producto.jpg)

[Video](evidencias/con-errores/videos/CP-05.webm)

### BUG-07. El subtotal de cada línea es $00.00

- **Pasos:** agregar 3 Combination Pliers y 1 Pliers; abrir el carrito.
- **Esperado:** subtotales de $42.45 y $12.01.
- **Obtenido:** ambos en $00.00. El total ($54.46) sí es correcto.

![BUG-07](evidencias/con-errores/CP-06_precios-y-totales.jpg)

[Video](evidencias/con-errores/videos/CP-06.webm)

### BUG-08. La X del carrito no elimina el producto

- **Pasos:** con el carrito anterior, pulsar la X de Pliers.
- **Esperado:** Pliers desaparece, el total es $42.45 y el ícono muestra 3.
- **Obtenido:** no pasa nada.

![BUG-08](evidencias/con-errores/CP-07_producto-eliminado.jpg)

[Video](evidencias/con-errores/videos/CP-07.webm)

### BUG-09. En el carrito, 100 se cambia a 10 sin aviso

- **Pasos:** agregar Pliers; en el carrito, escribir 100 y salir del campo.
- **Esperado:** queda en 99 con un aviso, como en la página del producto.
- **Obtenido:** queda en 10 sin aviso y el total pasa a $120.10.

![BUG-09](evidencias/con-errores/CP-08_limite-en-el-carrito.jpg)

[Video](evidencias/con-errores/videos/CP-08.webm)

### BUG-10. El carrito acepta cantidad 0

- **Pasos:** agregar Pliers; en el carrito, escribir 0 y salir del campo.
- **Esperado:** vuelve a 1, o el producto se elimina si así lo define el PO.
- **Obtenido:** queda en 0, el total es $0.00 y "Proceed to checkout" sigue visible.

![BUG-10](evidencias/con-errores/CP-08_cantidad-cero-en-el-carrito.jpg)

[Video](evidencias/con-errores/videos/CP-08.webm)

### BUG-11. Errores de ortografía en la interfaz

- **Pasos:** revisar el listado, la página de un producto y la de contacto.
- **Esperado y obtenido:**

| Lugar | Esperado | Obtenido |
|---|---|---|
| Orden del listado | Sort | Sorth |
| Botón de búsqueda | Search | Serch |
| Menú superior | Contact | Contakt |
| Página del producto | Related products | Reltded products |
| Campo de mensaje en contacto | Message | Massage |

![BUG-11](evidencias/con-errores/EXP-01_textos-del-listado.jpg)

[Reltded products](evidencias/con-errores/EXP-01_texto-productos-relacionados.jpg) · [Massage](evidencias/con-errores/EXP-02_enlace-home.jpg) · [video](evidencias/con-errores/videos/EXP-01.webm)

### BUG-12. "Home" lleva a la página de contacto

- **Pasos:** iniciar sesión y pulsar "Home".
- **Esperado:** listado de productos.
- **Obtenido:** formulario de contacto.

![BUG-12](evidencias/con-errores/EXP-02_enlace-home.jpg)

[Video](evidencias/con-errores/videos/EXP-02.webm)

### BUG-13. El menú del usuario muestra "User Data not found"

- **Pasos:** iniciar sesión y revisar el menú superior derecho.
- **Esperado:** nombre del cliente.
- **Obtenido:** "User Data not found".

![BUG-13](evidencias/con-errores/EXP-03_menu-de-usuario.jpg)

[Video](evidencias/con-errores/videos/EXP-03.webm)

### BUG-14. El logo no carga

- **Pasos:** abrir la página de inicio.
- **Esperado:** logo de Toolshop.
- **Obtenido:** imagen rota (`broken.png`, respuesta 404).

![BUG-14](evidencias/con-errores/EXP-01_textos-del-listado.jpg)

[Versión normal](evidencias/normal/EXP-01_textos-del-listado.jpg)

### BUG-15. La columna de eliminar se titula "Total"

- **Pasos:** agregar un producto y abrir el carrito.
- **Esperado:** la columna de la X no tiene título, como en la versión normal.
- **Obtenido:** se titula "Total", así que la tabla muestra dos columnas "Total".

![BUG-15](evidencias/con-errores/CP-06_precios-y-totales.jpg)

[Versión normal](evidencias/normal/CP-06_precios-y-totales.jpg)
