---
title: "Taller de tipos de prueba"
subtitle: "PagosYa, plataforma fintech"
description: "Identificación de pruebas, análisis de escenarios, diseño de casos de prueba y análisis crítico"
course: "Pruebas y Gestión de la Configuración"
program: "Ingeniería Informática"
institution: "Politécnico Colombiano Jaime Isaza Cadavid"
author:
  - "Valentina Villada Rendón"
  - "Sebastián López"
period: "2026-II"
lang: es-CO
toc-title: "Contenido"
keywords: [pruebas de software, aseguramiento de calidad, gestión de la configuración, fintech]
---

# Introducción

## Descripción del sistema

PagosYa es una plataforma fintech con ocho funcionalidades: registro de usuarios, inicio de sesión con autenticación en dos pasos (OTP), consulta de saldo, transferencias entre usuarios, pago de servicios públicos, historial de transacciones, notificaciones por correo y SMS, y una API pública para que otras empresas se integren.

La solución tiene una aplicación web, una aplicación móvil, un backend que expone una API REST, una base de datos y dos dependencias externas: una pasarela de pagos y un proveedor de SMS. Esas dos dependencias pesan mucho en la estrategia de pruebas porque no las controlamos. Pueden demorarse, caerse o responder algo inesperado, y aun así PagosYa tiene que dejar el dinero de sus usuarios en un estado correcto.

La figura 1 ubica los componentes y marca dónde actúa cada prueba propuesta. Los identificadores (FUN-01, INT-03, etc.) se definen en la Parte 1 y se usan en el resto del documento.

![**Figura 1.** Componentes de PagosYa y pruebas que actúan sobre cada uno. Los servicios externos están fuera del control del equipo.](figuras/01-arquitectura-pruebas.png)

## Alcance

El documento responde las cuatro partes del ejercicio y agrega dos apartados que ayudan a leerlas en conjunto: la gestión de la configuración que necesita PagosYa para que las pruebas sean repetibles y una matriz de trazabilidad entre funcionalidades y pruebas.

Quedan fuera de alcance las pruebas unitarias, porque el ejercicio parte de una vista externa del sistema y no hay código fuente (sí se ubican dentro del pipeline en la Parte 4), las pruebas de penetración completas y la verificación de cumplimiento regulatorio. Algunos controles de seguridad puntuales se cubren en NFU-02 y API-03.

: **Tabla 1.** Qué pide cada parte del ejercicio y qué contiene este documento.

| Parte | Lo que pide el ejercicio                        | Lo que contiene este documento                                                                                    |
|----------------|--------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| 1     | 24 pruebas distribuidas en nueve tipos          | 24 pruebas con identificador, criterio verificable y prioridad                                                    |
| 2     | Análisis de cinco escenarios                    | Tipo de prueba, forma de ejecución, validaciones y causas probables de cada escenario                             |
| 3     | Un caso funcional completo y uno de rendimiento | Dos casos funcionales (positivo y negativo), un caso E2E y un caso de rendimiento con su script de carga          |
| 4     | Tres preguntas de análisis crítico              | Respuestas con ejemplos de PagosYa y el orden de pruebas propuesto para el pipeline                               |

## Supuestos

El enunciado no fija límites, tiempos ni reglas de negocio detalladas. Para que los casos tengan datos verificables fijamos los valores de la tabla 2. En un proyecto real saldrían de los requisitos y se validarían con el dueño del producto.

: **Tabla 2.** Supuestos usados en el diseño de las pruebas.

| Tema           | Supuesto                                                                                                                                                                                                                                       |
|------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Moneda         | Pesos colombianos (COP), montos enteros.                                                                                                                                                                                                       |
| Autenticación  | Usuario, contraseña y OTP de 6 dígitos enviado por SMS. El OTP vence a los 5 minutos y sirve una sola vez; la cuenta se bloquea 15 minutos después de 3 intentos fallidos. Al validar el OTP, la API emite un token de acceso válido por 30 minutos. |
| Límites        | Transferencia mínima de $1 y tope diario de $5.000.000 por usuario.                                                                                                                                                                             |
| Transferencias | Son movimientos internos en la base de datos de PagosYa. La pasarela externa interviene en el pago de servicios públicos.                                                                                                                       |
| Notificaciones | Se envían de forma asíncrona a través de una cola de eventos.                                                                                                                                                                                  |
| API            | REST versionada bajo `/v1`, con cuerpos JSON y errores que traen un código y un mensaje.                                                                                                                                                        |
| Ambiente de QA | Pasarela y SMS en modo sandbox, buzón de correo de pruebas, OTP fijo `123456` para las cuentas de prueba y datos sintéticos que se restauran antes de cada ejecución.                                                                            |

## Riesgos que orientan las pruebas

No todas las fallas cuestan lo mismo. En una plataforma que mueve dinero, la prioridad de cada prueba depende del riesgo que cubre.

: **Tabla 3.** Riesgos principales de PagosYa y pruebas que los cubren.

| ID | Riesgo                                                                                    | Impacto | Probabilidad | Pruebas que lo cubren                                                       |
|------------|------------------------------------------------------------------------------------|--------------------|--------------------------|----------------------------------------------------------|
| R1 | Una transferencia o un pago queda a medias: dinero debitado sin acreditar o cobrado dos veces. | Alto    | Media        | FUN-03, INT-03, API-02, EXP-01, EXP-02, CP-FUN-001, CP-FUN-002              |
| R2 | La pasarela de pagos o el proveedor de SMS fallan o responden lento.                     | Alto    | Alta         | INT-01, INT-02, NFU-03                                                      |
| R3 | Alguien entra a una cuenta ajena por un OTP débil o una API mal protegida.                | Alto    | Media        | FUN-02, NFU-02, API-03                                                      |
| R4 | El sistema se degrada en los picos de uso, como los días de pago de nómina.               | Alto    | Alta         | NFU-01, CP-NF-001                                                           |
| R5 | Un despliegue rompe una funcionalidad que ya servía.                                      | Alto    | Media        | HUM-01, HUM-02                                                              |
| R6 | La aplicación falla en un navegador o dispositivo específico.                             | Medio   | Media        | COM-01, COM-02                                                              |

## Tipos de prueba considerados

Algunos tipos se cruzan: una prueba de API puede verificar una regla de negocio, y entonces también es funcional, o medir tiempos, y entonces es no funcional. En el taller clasificamos cada prueba por su objetivo principal, con las definiciones de la tabla 4.

: **Tabla 4.** Definición operativa de cada tipo de prueba.

| Tipo                    | Qué pregunta responde                                                                                        | Cuándo se ejecuta en PagosYa                                       |
|------------------------------------|----------------------------------------------------------------------------------------------------|----------------------------------------------------------------|
| Funcional               | ¿La funcionalidad hace lo que dice el requisito? Se prueba como caja negra, mirando entradas y resultados.    | Al terminar cada historia de usuario y en cada regresión.          |
| No funcional            | ¿Qué tan bien lo hace? Rendimiento, seguridad, disponibilidad, usabilidad.                                   | Antes de cada versión mayor y de forma periódica.                  |
| Integración             | ¿Dos componentes se entienden? Formatos, contratos y manejo de errores entre ellos.                          | En cada build y cuando cambia una interfaz o una dependencia.      |
| E2E (extremo a extremo) | ¿El recorrido completo de un usuario funciona con todas las capas reales?                                    | Antes de liberar, sobre los flujos críticos.                       |
| API                     | ¿Cada endpoint responde con el código, el contenido y la seguridad correctos?                                | En cada build; son rápidas y estables.                             |
| Aceptación              | ¿El negocio acepta lo construido según sus criterios?                                                        | Al cerrar una historia y antes de salir a producción (UAT).        |
| Humo                    | ¿La versión desplegada está viva y vale la pena seguir probando?                                             | Inmediatamente después de cada despliegue, en cada ambiente.       |
| Exploratoria            | ¿Qué falla que nadie anticipó? Sesiones con una misión y un tiempo definidos, sin guion paso a paso.         | Sobre funcionalidades nuevas o de alto riesgo.                     |
| Compatibilidad          | ¿Funciona igual en los navegadores, dispositivos y versiones que se soportan?                                | Antes de liberar y cuando cambia la matriz de soporte.             |

# Parte 1. Identificación de tipos de prueba

Cada prueba tiene un identificador con el prefijo de su tipo. La prioridad sale del riesgo que cubre (tabla 3) y el criterio de cada una está escrito para que el resultado sea verificable: pasa o no pasa, sin interpretación.

## 1.1 Pruebas funcionales

: **Tabla 5.** Pruebas funcionales.

| ID     | Funcionalidad                | Condiciones a verificar                                                                                                                                                                                                                                        | Técnica                    | Prioridad |
|------------------|------------------------------|------------------------------------------------------------------------------------------------------|----------------------------|----------------------|
| FUN-01 | Registro de usuarios         | Con datos válidos la cuenta se crea en estado "pendiente de confirmación". Se rechazan, con un mensaje por campo: correo o celular ya registrados, campos obligatorios vacíos, correo con formato inválido y contraseña fuera de la política (mínimo 8 caracteres, con mayúscula, número y símbolo). | Partición de equivalencias | Alta      |
| FUN-02 | Login con OTP                | Usuario, contraseña y OTP correctos dan acceso. El acceso se niega con un OTP incorrecto, vencido (más de 5 minutos) o ya usado. Al tercer intento fallido la cuenta se bloquea 15 minutos.                                                                      | Tabla de decisión          | Alta      |
| FUN-03 | Transferencia entre usuarios | El origen se debita y el destino se acredita por el mismo valor. Montos límite: $0 y negativos se rechazan; $1 se acepta; el saldo exacto se acepta; saldo + $1 se rechaza por saldo insuficiente; el tope diario se acepta y tope + $1 se rechaza.              | Valores límite             | Alta      |
| FUN-04 | Pago de servicios públicos   | Con una referencia válida se consulta la factura, se paga y se genera el comprobante. Una referencia inexistente o una factura ya pagada se rechazan sin debitar dinero.                                                                                         | Partición de equivalencias | Alta      |
| FUN-05 | Historial de transacciones   | Cada movimiento muestra fecha, tipo, monto, contraparte, estado y número de comprobante, del más reciente al más antiguo. El filtro por fechas devuelve solo los movimientos del rango, incluidos los de los días extremos.                                      | Partición y valores límite | Media     |

## 1.2 Pruebas no funcionales

: **Tabla 6.** Pruebas no funcionales.

| ID     | Atributo                     | Prueba                                                                                                                                         | Criterio de aceptación                                                                                                                                                                                  | Prioridad |
|------------------|----------------------------|------------------------------------------------------------------|------------------------------------------------------------------|----------------------|
| NFU-01 | Rendimiento                  | Prueba de carga sobre la consulta de saldo con 5.000 usuarios concurrentes. Se detalla en CP-NF-001.                                            | p95 ≤ 2 s y errores < 1 % durante la carga sostenida.                                                                                                                                                   | Alta      |
| NFU-02 | Seguridad                    | Robustez del OTP: se intenta reutilizar un código, adivinarlo por fuerza bruta, usarlo después de vencido y pedir reenvíos en ráfaga.             | El OTP deja de servir a los 5 minutos o después de un uso; la cuenta se bloquea tras 3 fallos; se permiten como máximo 3 reenvíos cada 10 minutos.                                                       | Alta      |
| NFU-03 | Disponibilidad y resiliencia | Se simula la caída de la pasarela de pagos (responde 503 o no responde) en medio de una ventana de pagos.                                        | Ningún pago queda debitado sin estado final; el usuario ve "servicio no disponible"; saldo, transferencias e historial siguen operando; al volver la pasarela, los pagos pendientes se concilian.         | Alta      |

## 1.3 Pruebas de integración

: **Tabla 7.** Pruebas de integración.

| ID     | Componentes                                         | Qué se valida                                                                                                                                                                                                                                                                         | Cómo se aísla                                                                                | Prioridad |
|------------------|------------------------------|--------------------------------------------------------------------------------------|--------------------------------------------|----------------------|
| INT-01 | Backend y pasarela de pagos                         | La solicitud de pago cumple el contrato de la pasarela y el backend maneja las cuatro respuestas posibles: aprobado, rechazado, tiempo de espera agotado y notificación (webhook) duplicada. Ante un timeout el pago queda "pendiente" y se concilia; un webhook repetido no genera un segundo débito. | Pasarela en sandbox; WireMock para simular el timeout y el webhook duplicado.                | Alta      |
| INT-02 | Backend, cola de eventos y proveedores de SMS y correo | El OTP y las notificaciones salen con el número, el correo y la plantilla correctos. Si el proveedor de SMS responde error (500) o limita el envío (429), el backend reintenta con espera creciente y el usuario puede pedir el código por correo.                                     | Proveedor en modo de prueba; stub que devuelve 500 y 429; buzón de correo de pruebas.         | Alta      |
| INT-03 | API y base de datos                                 | La transferencia se guarda en una sola transacción: débito, crédito y registro en el historial quedan juntos o no queda ninguno. Se fuerza un error entre el débito y el crédito para verificar el rollback.                                                                           | Base de datos real en contenedor (Testcontainers) con datos sembrados.                       | Alta      |

## 1.4 Pruebas E2E

: **Tabla 8.** Pruebas extremo a extremo.

| ID     | Flujo                                                                 | Plataforma            | Qué se valida                                                                                                                                                         | Prioridad |
|------------------|--------------------------------------------------|--------------------------|------------------------------------------------------------------------------------|----------------------|
| E2E-01 | Registro → confirmación con OTP → login → transferencia → historial    | Web                   | Un usuario nuevo completa el recorrido sin intervención manual y al final los saldos e historiales de origen y destino son consistentes. Se detalla en CP-E2E-001.        | Alta      |
| E2E-02 | Login → pago de servicio público → comprobante → notificaciones        | Móvil (Android e iOS) | El pago se debita, el comprobante se puede consultar después, el movimiento aparece en el historial y llegan el correo y el SMS de confirmación.                        | Alta      |

Se automatizan con Playwright en web y con Appium en móvil. Los SMS se leen desde la consola del proveedor en modo de prueba y los correos desde el buzón de pruebas, para que la ejecución no dependa de un celular físico.

## 1.5 Pruebas de API

: **Tabla 9.** Pruebas de API.

| ID     | Petición                                                                                     | Respuesta esperada | Aserciones                                                                                                                                                                  | Prioridad |
|------------------|------------------------------------------------------|------------------------|----------------------------------------------------------------------------------|----------------------|
| API-01 | `GET /v1/cuentas/{id}/saldo` con un token válido                                              | 200 OK             | El cuerpo cumple el esquema del contrato: `balance` existe, es numérico, no es nulo y es mayor o igual a cero; `currency` es "COP"; el valor coincide con la base de datos.    | Alta      |
| API-02 | `POST /v1/transferencias` con datos válidos y cabecera `Idempotency-Key`                      | 201 Created        | La respuesta trae `id`, `monto`, `estado` y `fecha`. Si se reenvía la misma petición con la misma llave, devuelve la misma transacción y no hay un segundo débito.             | Alta      |
| API-03 | `GET /v1/cuentas/{id}/saldo` sin token, con un token vencido y con el token de otro usuario   | 401, 401 y 403     | Ningún caso expone datos de la cuenta. El error trae un código y un mensaje sin detalles internos: sin trazas de pila ni nombres de tablas.                                  | Alta      |

## 1.6 Pruebas de aceptación

Los criterios están escritos en Gherkin para que negocio y QA hablen del mismo comportamiento. Los valida el dueño del producto en la etapa de UAT, sobre el ambiente de preproducción. Las dos son de prioridad alta.

**ACE-01. Transferir dinero a otro usuario.** Como usuario de PagosYa quiero enviar dinero a otro usuario con su número de celular, para pagarle sin usar efectivo.

```gherkin
Característica: Transferencia entre usuarios

  Escenario: Transferencia aprobada a un usuario registrado
    Dado que Ana tiene un saldo de $1.000.000 y una sesión activa
    Y que Bruno está registrado con el celular 300 000 0002
    Cuando Ana transfiere $500.000 a ese celular y confirma con el OTP
    Entonces Ana ve un comprobante con el número de la transacción
    Y el saldo de Ana queda en $500.000
    Y Bruno recibe una notificación con el valor recibido
```

**ACE-02. Pagar un servicio público.** Como usuario quiero pagar mis facturas de servicios desde la aplicación, para no hacer filas ni manejar efectivo.

```gherkin
Característica: Pago de servicios públicos

  Escenario: Pago de una factura de energía
    Dado que Ana tiene un saldo de $300.000
    Y tiene una factura de energía pendiente por $85.400 con referencia 7701234567
    Cuando paga la factura desde la opción "Pagar servicios"
    Entonces recibe un comprobante descargable con la referencia y el valor pagado
    Y la factura aparece como pagada al consultarla de nuevo
    Y el saldo de Ana queda en $214.600
```

## 1.7 Pruebas de humo

: **Tabla 10.** Pruebas de humo.

| ID     | Verificación                                                                                              | Criterio de éxito                                                                                          | Prioridad |
|------------------|--------------------------------------------------------------------------------------|--------------------------------------------------------------------------|----------------------|
| HUM-01 | Login con OTP de un usuario sintético, por la interfaz web y por la API.                                   | El usuario entra al inicio y la API emite un token válido.                                                 | Alta      |
| HUM-02 | Consulta de saldo del mismo usuario y revisión del endpoint de salud de las dependencias.                  | El saldo aparece en menos de 2 s y la base de datos, la pasarela y el proveedor de SMS reportan estado "UP". | Alta      |

Las dos corren automáticamente después de cada despliegue, en todos los ambientes. Si una falla, el pipeline detiene la promoción de la versión y, en producción, hace rollback a la anterior. En producción usan una cuenta sintética y solo operaciones de lectura, así que no mueven dinero real. La suite completa debe terminar en menos de 5 minutos.

## 1.8 Pruebas exploratorias

Cada prueba exploratoria es una sesión con una misión, un tiempo fijo y unas ideas de partida. El tester decide sobre la marcha qué probar y al final deja notas, evidencias y los defectos encontrados.

: **Tabla 11.** Misiones de las sesiones exploratorias.

| ID     | Misión                                                                                                                                          | Ideas de partida                                                                                                                                                                                  | Duración | Riesgo |
|------------------|--------------------------------------------------------------------|------------------------------------------------------------------------------|--------------------|----------------|
| EXP-01 | Explorar la transferencia con interrupciones de red para descubrir si queda dinero debitado sin acreditar o transferencias duplicadas.           | Activar el modo avión justo después de confirmar; pasar de Wi-Fi a datos móviles a mitad de la operación; cerrar la app a la fuerza mientras procesa; reintentar al volver la conexión.             | 60 min   | R1     |
| EXP-02 | Explorar el pago de servicios y el OTP con acciones repetidas o fuera de orden para descubrir pagos dobles o sesiones inconsistentes.            | Doble toque en "Pagar"; botón atrás después de pagar; la misma cuenta abierta en dos dispositivos; app en segundo plano mientras llega el OTP; pedir un OTP nuevo e intentar usar el anterior.     | 60 min   | R1, R3 |

Lo que se descubra en una sesión y valga la pena repetir se convierte en un caso de regresión automatizado.

## 1.9 Pruebas de compatibilidad

: **Tabla 12.** Pruebas de compatibilidad.

| ID     | Plataforma        | Matriz                                                                                                                                              | Qué se valida                                                                                                                                         | Prioridad |
|------------------|--------------------------|--------------------------------------------------------------------------|------------------------------------------------------------|----------------------|
| COM-01 | Aplicación web    | Chrome, Edge y Firefox en sus dos últimas versiones sobre Windows; Safari en macOS y en iOS. Anchos de pantalla de 360, 768 y 1440 px.              | Registro, login, transferencia y pago de servicios funcionan igual en todos; no hay elementos cortados ni botones inaccesibles; no hay errores en la consola. | Alta      |
| COM-02 | Aplicación móvil  | Android desde la versión mínima soportada hasta la más reciente, en gama baja y alta; iOS en sus dos últimas versiones mayores; teléfonos pequeños y tabletas. | Instalación y actualización, permiso de notificaciones, autocompletado del OTP desde el SMS, modo oscuro y tamaño de texto ampliado.                   | Alta      |

Se ejecutan sobre dispositivos reales en una nube de dispositivos (BrowserStack o LambdaTest). Además, la regresión automatizada corre en cada build sobre los motores Chromium, Firefox y WebKit de Playwright.

# Parte 2. Análisis de escenarios

Para cada escenario respondemos las preguntas del enunciado (qué tipo de prueba es, cómo la ejecutaríamos y qué validaríamos) y agregamos las causas probables, porque saber dónde buscar define qué prueba sirve.

## Escenario 1. La transferencia de $500.000 no se refleja de inmediato

> Un usuario transfiere $500.000, pero el dinero no se refleja inmediatamente en la cuenta destino.

### ¿Qué pruebas aplicaríamos? ¿Es funcional, de integración o E2E?

Primero hay que aclarar qué dice el requisito. Si una transferencia entre usuarios de PagosYa debe acreditarse de inmediato (es un movimiento dentro de la misma base de datos), la demora es un defecto. Si el producto acepta una acreditación diferida, el defecto aparece cuando se supera el tiempo acordado o cuando el usuario no ve que la operación sigue en proceso.

Con eso claro, aplicaríamos los tres tipos, porque cada uno responde una pregunta distinta:

- **Funcional (FUN-03):** confirma que la regla está bien implementada: montos, cuentas y validaciones. Si pasa en aislamiento, la falla no está en la lógica de la transferencia.
- **Integración (INT-03 y la cola de eventos):** es la que localiza el defecto. El síntoma ocurre entre componentes: el débito se registró y el crédito no, el crédito depende de un mensaje que nadie procesó o la consulta de saldo lee una copia desactualizada.
- **E2E (E2E-01):** confirma la corrección desde la experiencia del usuario una vez resuelto el problema.

Por eso la clasificamos principalmente como **prueba de integración**. La figura 2 muestra el flujo esperado y los tres puntos donde puede romperse.

![**Figura 2.** Flujo de una transferencia y puntos donde puede fallar la acreditación.](figuras/02-secuencia-transferencia.png)

### ¿Cómo la ejecutaríamos?

1. Preparar dos cuentas sintéticas con saldos conocidos: A con $1.000.000 y B con $200.000.
2. Ejecutar la transferencia de $500.000 por la API y por la interfaz.
3. Seguir la transacción por su identificador en la base de datos, en la cola de eventos y en los logs del backend.
4. Medir el tiempo entre la confirmación que recibe A y el momento en que B ve el crédito.
5. Repetir el flujo inyectando fallas: consumidor de la cola detenido, latencia en la base de datos y réplica de lectura retrasada.

### ¿Qué validaríamos?

- **Atomicidad:** el débito y el crédito quedan registrados juntos o no queda ninguno.
- **Conservación del dinero:** la suma de los saldos de A y B es $1.200.000 antes y después de la operación.
- **Estado coherente:** la transacción pasa de "pendiente" a "aprobada" y nunca queda "aprobada" sin crédito.
- **Tiempo de acreditación:** dentro de lo acordado, por ejemplo menos de 5 segundos.
- **Información al usuario:** si la operación sigue en proceso, A y B lo ven así, en lugar de un saldo incorrecto.
- **Sin duplicados:** un reintento no genera una segunda transferencia.

## Escenario 2. El saldo tarda 8 segundos con un millón de usuarios conectados

> La aplicación tarda 8 segundos en mostrar el saldo cuando hay 1 millón de usuarios conectados.

### ¿Qué tipo de prueba lo detecta?

Una prueba no funcional de **rendimiento**. La prueba de **carga** reproduce el volumen esperado y muestra si se cumple el tiempo acordado. La de **estrés** sube la carga más allá de ese volumen para encontrar el punto en que el sistema se degrada o se cae. Ninguna prueba funcional lo detecta: con un solo usuario el saldo responde bien.

### ¿Cómo se ejecuta?

Lo primero es modelar la carga. Un millón de usuarios conectados no hacen un millón de peticiones en el mismo segundo: cada uno lee, navega y espera entre una acción y otra. Con los supuestos de la tabla 13, la carga objetivo es de 15.000 consultas de saldo por segundo.

: **Tabla 13.** Modelo de carga para el escenario 2.

| Dato                                                       | Valor                                     |
|--------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------|
| Usuarios conectados en el pico                             | 1.000.000                                 |
| Tiempo promedio entre dos acciones de un mismo usuario     | 20 s                                      |
| Peticiones totales al backend                              | 1.000.000 / 20 = 50.000 por segundo       |
| Proporción que corresponde a consultas de saldo            | 30 %                                      |
| Carga objetivo sobre `GET /v1/cuentas/{id}/saldo`          | 15.000 peticiones por segundo             |

Con ese objetivo, la ejecución sigue estos pasos:

1. Usar un ambiente de preproducción con la misma configuración de producción: tamaño y número de instancias, caché, réplicas y volumen de datos. Un resultado obtenido en un ambiente pequeño no se puede extrapolar en línea recta.
2. Escribir el script en k6 o JMeter. Cada usuario virtual toma el token de una cuenta sintética, consulta el saldo y espera antes de la siguiente acción.
3. Subir la carga por escalones (25 %, 50 %, 75 % y 100 % del objetivo) con mesetas de 10 minutos. Después, la prueba de estrés continúa hasta el 150 % para encontrar el punto de quiebre.
4. Generar la carga desde varios nodos (k6 distribuido, Grafana Cloud k6 o JMeter en modo remoto), porque una sola máquina no produce ese volumen.
5. Monitorear el backend y la base de datos mientras corre, para relacionar el tiempo de respuesta con el recurso que se satura.

### ¿Qué se mide?

- Tiempo de respuesta en los percentiles 95 y 99. El promedio esconde a los usuarios que esperan 8 segundos.
- Peticiones atendidas por segundo y porcentaje de errores.
- CPU, memoria, uso del pool de conexiones a la base de datos, consultas lentas y tasa de aciertos de la caché.

Además del tiempo, la prueba debe mostrar en qué escalón empieza la degradación y qué recurso la provoca, por ejemplo un pool de conexiones agotado o una consulta sin índice. Con eso el equipo sabe qué corregir.

## Escenario 3. La API responde 200, pero el campo balance viene vacío

> La API devuelve código 200 pero el campo "balance" viene vacío en el JSON.

### ¿Qué tipo de prueba lo detecta?

Una **prueba de API** con validación de **contrato**, es decir, del esquema del JSON. Una prueba que solo revisa el código de estado pasa en este caso, y ese es justamente el problema: el 200 indica que el servidor procesó la petición, pero no dice nada del contenido.

La respuesta también revela un defecto de diseño del backend. Si no puede obtener el saldo, debería responder un error (por ejemplo, 503) en lugar de un 200 incompleto, que el front-end podría mostrar como $0 a un usuario que sí tiene dinero.

### ¿Qué validaríamos?

- Estado 200 y cabecera `Content-Type: application/json`.
- Que el cuerpo cumpla el esquema del contrato OpenAPI: `balance` presente, numérico, no nulo, no vacío y mayor o igual a cero.
- Que `accountId` corresponda al dueño del token y que `currency` sea "COP".
- Que el valor coincida con la base de datos en cuentas con saldo conocido: en cero, con saldo positivo y con muchos movimientos.
- El caso negativo: si falla la fuente del saldo, la API responde un error 5xx con un mensaje controlado, nunca un 200 con datos vacíos.

Así quedaría automatizada con Playwright y un validador de JSON Schema (Ajv). Con la respuesta del escenario, la prueba falla en la validación del esquema y Ajv reporta `must be number` en `/balance`.

```typescript
import { test, expect } from '@playwright/test';
import Ajv from 'ajv';

const esquemaSaldo = {
  type: 'object',
  required: ['accountId', 'balance', 'currency'],
  properties: {
    accountId: { type: 'string', minLength: 1 },
    balance: { type: 'number', minimum: 0 },
    currency: { const: 'COP' },
  },
};

test('API-01 la consulta de saldo cumple el contrato', async ({ request }) => {
  const validar = new Ajv().compile(esquemaSaldo);

  const respuesta = await request.get('/v1/cuentas/ACC-0001/saldo', {
    headers: { Authorization: `Bearer ${process.env.TOKEN_QA}` },
  });
  const cuerpo = await respuesta.json();

  expect(respuesta.status()).toBe(200);
  expect(validar(cuerpo), JSON.stringify(validar.errors)).toBe(true);
  expect(cuerpo.balance).toBe(1_000_000); // saldo sembrado en QA
});
```

## Escenario 4. En Safari móvil el botón "Pagar" no responde

> En Safari móvil el botón "Pagar" no responde.

### ¿Qué tipo de prueba es?

Una prueba de **compatibilidad**. Si el botón funciona en Chrome y en Android, la lógica de pago está bien y lo que falla depende del navegador. Safari en iOS usa el motor WebKit, que interpreta algunos eventos, estilos y funciones de JavaScript de forma distinta a Chromium. Como el defecto bloquea el pago, también impide aceptar el flujo para ese grupo de usuarios.

La tabla 14 resume las causas que revisaríamos primero.

: **Tabla 14.** Causas frecuentes de un botón que no responde en Safari para iOS.

| Causa probable                                                                                                                                                               | Cómo se confirma                                                                      |
|--------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------|
| El "botón" es un `div` con un evento `click`, sin `cursor: pointer` ni rol de botón. Safari en iOS no siempre genera el clic sobre elementos que no considera interactivos.   | Inspeccionar el elemento y probar con un `<button>` real.                             |
| Un elemento transparente (un banner, una capa de carga o una barra fija) queda encima del botón y recibe el toque.                                                            | Resaltar en Web Inspector el elemento que recibe el toque.                            |
| El código usa una función de JavaScript que esa versión de Safari no soporta y el error detiene el script.                                                                     | Revisar la consola de Web Inspector al cargar la página y al tocar el botón.          |
| El botón sigue deshabilitado porque la validación del formulario espera un evento que Safari dispara distinto, por ejemplo al usar el autocompletado.                          | Revisar el estado `disabled` del botón después de llenar el formulario con autocompletado. |

### ¿Qué herramienta usaríamos?

- **Dispositivo real o nube de dispositivos** (BrowserStack o LambdaTest), para reproducir el fallo en las versiones de iOS de la matriz COM-01.
- **Web Inspector de Safari**, con el iPhone conectado a un Mac, para ver la consola, el elemento que recibe el toque y las peticiones de red.
- **Playwright con WebKit**, para la regresión: una vez corregido, el flujo de pago se agrega al proyecto que emula un iPhone y corre en cada build.

```typescript
// playwright.config.ts
projects: [
  { name: 'escritorio-chrome', use: { ...devices['Desktop Chrome'] } },
  { name: 'iphone-safari', use: { ...devices['iPhone 15'] } }, // motor WebKit
],
```

La emulación no reemplaza al dispositivo real, pero detecta en cada build la mayoría de las regresiones propias de WebKit.

### ¿Qué validaríamos?

Que el botón responda al primer toque en todas las versiones de la matriz, que el pago se procese una sola vez, que no aparezcan errores en la consola y que los demás botones del flujo (confirmar, cancelar y descargar el comprobante) también funcionen.

## Escenario 5. Después del despliegue no se puede iniciar sesión

> Después de desplegar una nueva versión en producción no se puede iniciar sesión. El sistema carga y el botón de registro sí funciona.

### Lectura de los síntomas

Los síntomas acotan el problema. Que el sistema cargue indica que el despliegue terminó y el servidor responde. Que el registro funcione indica que el backend y la base de datos atienden escrituras. Lo que falla es el login, que depende de piezas propias: la verificación de credenciales y del OTP y la emisión del token de sesión.

Por eso, antes que un error de código, sospecharíamos de la configuración del ambiente: una llave de firma de tokens distinta, una variable del servicio de autenticación que no se cargó en producción o una credencial vencida del proveedor de SMS. Es un fallo típico cuando la configuración no se versiona ni se promueve junto con el código.

### ¿Qué prueba faltó ejecutar?

Faltaron dos, en momentos distintos:

- **Antes de desplegar:** la regresión automatizada del login en preproducción. Si el defecto era de código, ahí se habría detectado.
- **Después de desplegar:** la prueba de humo. Si el defecto era de una configuración propia de producción, ninguna prueba anterior podía verlo, y la de humo lo habría mostrado en minutos.

### ¿Qué prueba se debió ejecutar inmediatamente después del despliegue?

La **prueba de humo** sobre producción (HUM-01 y HUM-02), automatizada como último paso del pipeline: login con OTP de un usuario sintético, consulta de su saldo y revisión del endpoint de salud. Si falla, el pipeline hace rollback a la versión anterior sin esperar a que los usuarios reporten el problema. Con un despliegue canario, por ejemplo con el 5 % del tráfico en la versión nueva, el impacto habría sido todavía menor.

: **Tabla 15.** Qué control habría detectado la falla del escenario 5.

| Momento                  | Control                                                   | Qué habría detectado                                                    |
|----------------------------------------|--------------------------------------------------------------------------------|--------------------------------------------------------------------------------|
| Antes de desplegar       | Regresión automatizada del login en preproducción         | Un defecto de código en la autenticación                               |
| Durante el despliegue    | Health check del servicio de autenticación                | El servicio caído o sin conexión con sus dependencias                  |
| Inmediatamente después   | Prueba de humo en producción (HUM-01 y HUM-02)            | Cualquier causa, incluida una configuración propia de producción        |
| Primeras horas           | Alerta sobre la tasa de inicios de sesión exitosos        | Una degradación parcial que afecte solo a una parte de los usuarios     |

# Parte 3. Diseño de casos de prueba

El enunciado pide el caso funcional completo dos veces. Lo aprovechamos para diseñar un caso positivo y uno negativo, porque en un sistema de pagos el comportamiento ante el error importa tanto como el camino feliz. Agregamos el caso E2E del flujo planteado en clase y el caso de rendimiento. Todos los datos son sintéticos y pertenecen al ambiente de QA.

## 3.1 CP-FUN-001. Transferencia exitosa entre dos usuarios

| Campo            | Detalle                                                    |
|--------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **ID**           | CP-FUN-001                                                 |
| **Título**       | Transferencia exitosa entre dos usuarios                   |
| **Módulo**       | Transferencias                                             |
| **Tipo**         | Funcional, positivo; ejecución manual y automatizable      |
| **Técnica**      | Partición de equivalencias: clase de montos válidos        |
| **Prioridad**    | Alta                                                       |
| **Trazabilidad** | FUN-03 · ACE-01 · riesgo R1                                |

### Precondiciones

1. Los usuarios A y B están registrados y activos.
2. A inició sesión con usuario, contraseña y OTP.
3. Saldo inicial de A: $1.000.000. Saldo inicial de B: $200.000.
4. A no ha hecho transferencias en el día, así que tiene disponible el tope diario completo ($5.000.000).

### Datos de prueba

| Dato                | Valor                                                              |
|------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------|
| Usuario A (origen)  | Ana Torres · ana.torres@qa.pagosya.test · celular 300 000 0001      |
| Usuario B (destino) | Bruno Díaz · bruno.diaz@qa.pagosya.test · celular 300 000 0002      |
| Monto               | $500.000                                                           |
| Descripción         | Pago arriendo                                                      |
| OTP                 | 123456 (valor fijo del sandbox de QA)                              |

### Pasos

| N.º | Acción                                                        | Resultado esperado                                                                                       |
|------------|------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------|
| 1   | En el menú principal, seleccionar "Transferir".               | Se abre el formulario con el saldo disponible: $1.000.000.                                               |
| 2   | Escribir el celular de B.                                     | Aparece el nombre enmascarado del destinatario ("Bruno D.") para confirmarlo.                            |
| 3   | Ingresar el monto y la descripción, y pulsar "Continuar".     | Se muestra el resumen: destinatario, monto de $500.000 y costo de $0.                                     |
| 4   | Pulsar "Confirmar".                                           | Llega un OTP por SMS al celular de A y aparece el campo para ingresarlo.                                 |
| 5   | Ingresar el OTP y confirmar.                                  | Mensaje "Transferencia exitosa" con número de comprobante, fecha y hora.                                 |
| 6   | Consultar el saldo y el historial de A.                       | Saldo de $500.000; movimiento "Transferencia enviada" por -$500.000 en estado "Aprobada".                 |
| 7   | Iniciar sesión como B y consultar su saldo y su historial.    | Saldo de $700.000; movimiento "Transferencia recibida" por +$500.000 con el mismo número de comprobante.  |

### Resultado esperado

- La transferencia queda aprobada con un único número de comprobante, visible para A y para B.
- Saldos finales: A con $500.000 y B con $700.000. La suma de ambos sigue siendo $1.200.000.
- A y B reciben la notificación por correo y por SMS.

**Postcondición:** el script de datos de prueba restaura los saldos iniciales para la siguiente ejecución.

**Criterio de aprobación:** el caso pasa solo si todos los pasos cumplen su resultado esperado. Si alguno falla, se registra el defecto con el paso, la evidencia (captura y log con el identificador de la transacción) y la versión probada.

## 3.2 CP-FUN-002. Transferencia rechazada por saldo insuficiente

| Campo            | Detalle                                          |
|--------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **ID**           | CP-FUN-002                                       |
| **Título**       | Transferencia rechazada por saldo insuficiente   |
| **Módulo**       | Transferencias                                   |
| **Tipo**         | Funcional, negativo                              |
| **Técnica**      | Valores límite: saldo disponible + $1            |
| **Prioridad**    | Alta                                             |
| **Trazabilidad** | FUN-03 · API-02 · riesgo R1                      |

### Precondiciones

1. Los usuarios A y B están registrados y activos, y A tiene una sesión iniciada.
2. Saldo inicial de A: $300.000. Saldo inicial de B: $200.000.
3. Se cuenta con un token de acceso válido de A para el paso que se ejecuta por API.

### Datos de prueba

| Dato                | Valor                                                   |
|------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------|
| Usuario A (origen)  | Ana Torres · ana.torres@qa.pagosya.test                 |
| Usuario B (destino) | Bruno Díaz · celular 300 000 0002                       |
| Monto               | $300.001 (saldo de A + $1)                              |

### Pasos

| N.º | Acción                                                                                         | Resultado esperado                                                                                                     |
|------------|------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------|
| 1   | Seleccionar "Transferir" y escribir el celular de B.                                           | Aparece el destinatario para confirmarlo.                                                                              |
| 2   | Ingresar $300.001 y pulsar "Continuar".                                                        | Mensaje "Saldo insuficiente. Tu saldo disponible es $300.000". El sistema no pide OTP ni crea la transacción.           |
| 3   | Enviar la misma transferencia directamente a `POST /v1/transferencias`, sin pasar por la interfaz. | Respuesta 422 con el código `SALDO_INSUFICIENTE`. La regla también se valida en el backend y no depende de la pantalla. |
| 4   | Consultar el saldo y el historial de A y de B.                                                 | A sigue con $300.000 y B con $200.000. No aparece ningún movimiento nuevo.                                             |

### Resultado esperado

- No se mueve dinero y no se crea ninguna transacción.
- El mensaje al usuario es claro e indica el saldo disponible.
- La API rechaza la operación aunque se omita la interfaz.

**Criterio de aprobación:** el caso pasa si los cuatro pasos cumplen su resultado esperado. Si en el paso 3 la API acepta la transferencia, el defecto se reporta con severidad crítica, porque permitiría dejar cuentas con saldo negativo.

## 3.3 CP-E2E-001. Flujo completo de un usuario nuevo hasta su primera transferencia

Este caso sigue el flujo planteado en clase: un usuario nuevo se registra, confirma su cuenta con OTP, inicia sesión, transfiere dinero y verifica el movimiento en el historial. A diferencia de los casos funcionales, aquí se recorre el sistema completo, con el proveedor de SMS y el correo en modo de prueba.

| Campo            | Detalle                                                                |
|--------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **ID**           | CP-E2E-001                                                             |
| **Título**       | Flujo completo de un usuario nuevo hasta su primera transferencia      |
| **Tipo**         | E2E, automatizado con Playwright en la aplicación web                  |
| **Prioridad**    | Alta                                                                   |
| **Trazabilidad** | E2E-01 · FUN-01 · FUN-02 · FUN-03 · FUN-05 · INT-02                     |

### Precondiciones

1. Ambiente de QA con la última versión candidata desplegada y la prueba de humo aprobada.
2. Proveedor de SMS en sandbox y buzón de correo de pruebas disponibles.
3. El correo laura.gomez@qa.pagosya.test no está registrado.
4. Existe el usuario B (Bruno Díaz) con un saldo de $200.000.
5. Regla del ambiente de QA: toda cuenta nueva recibe $300.000 al activarse, para poder transferir sin una recarga previa.

### Datos de prueba

| Dato             | Valor                                        |
|------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------|
| Nombre           | Laura Gómez                                  |
| Correo           | laura.gomez@qa.pagosya.test                  |
| Celular          | 300 000 0003                                 |
| Contraseña       | `Prueba*2026`                                |
| Destino y monto  | Bruno Díaz (celular 300 000 0002) · $100.000 |

### Pasos

| N.º | Acción                                                                                          | Resultado esperado                                                                                                   |
|------------|------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------|
| 1   | Registro: llenar el formulario con los datos de prueba y enviarlo.                              | La cuenta se crea en estado "pendiente de confirmación" y llega un OTP al celular.                                   |
| 2   | Confirmación: ingresar el OTP recibido por SMS.                                                 | La cuenta pasa a "activa", aparece el mensaje de bienvenida y se acreditan los $300.000 de la regla de QA.           |
| 3   | Login: iniciar sesión con correo, contraseña y un OTP nuevo.                                    | El usuario entra al inicio y ve un saldo de $300.000.                                                                |
| 4   | Transferencia: enviar $100.000 al celular de B y confirmar con OTP.                             | La transacción queda "Aprobada" y se muestra el comprobante.                                                         |
| 5   | Notificaciones: revisar el SMS en la consola del sandbox y el correo en el buzón de pruebas.     | Laura recibe el correo y el SMS de confirmación con el valor y el número de comprobante.                             |
| 6   | Historial: consultar el historial de Laura y el de B.                                           | Laura ve un débito de $100.000 y un saldo de $200.000; B ve un crédito de $100.000 y un saldo de $300.000.             |

### Resultado esperado

El usuario nuevo completa el recorrido sin intervención manual y al final las cuentas quedan consistentes: Laura con $200.000, B con $300.000 y la misma transacción en ambos historiales.

**Postcondición:** se elimina la cuenta de Laura y se restaura el saldo de B.

**Criterio de aprobación:** el caso pasa solo si los seis pasos cumplen su resultado esperado. Si falla cualquiera, se adjunta la traza de Playwright (capturas, video y tráfico de red) y se reporta el defecto indicando el paso.

## 3.4 CP-NF-001. Rendimiento de la consulta de saldo

| Campo                                  | Detalle                                                                                                                                                                                                                                   |
|----------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| **ID**                                 | CP-NF-001                                                                                                                                                                                                                                 |
| **Objetivo**                           | Verificar que la consulta de saldo responda en un tiempo aceptable cuando muchos usuarios la usan al mismo tiempo.                                                                                                                        |
| **Transacción medida**                 | `GET /v1/cuentas/{id}/saldo`, que alimenta la pantalla de inicio.                                                                                                                                                                         |
| **Ambiente**                           | Preproducción con la misma topología de producción y 500.000 cuentas sintéticas.                                                                                                                                                         |
| **Número de usuarios simultáneos**     | 5.000 usuarios virtuales en el perfil nominal y 10.000 en el perfil de pico.                                                                                                                                                              |
| **Perfil de carga**                    | Subida gradual de 5 minutos, carga sostenida de 15 minutos y bajada de 2 minutos.                                                                                                                                                         |
| **Comportamiento del usuario virtual** | Consulta el saldo con su token, espera entre 5 y 10 segundos (tiempo de lectura) y repite.                                                                                                                                                |
| **Tiempo máximo permitido**            | Perfil nominal: p95 ≤ 2 s y p99 ≤ 3 s. Perfil de pico: p95 ≤ 3 s y p99 ≤ 5 s.                                                                                                                                                             |
| **Métricas a evaluar**                 | Tiempo de respuesta (p95 y p99); porcentaje de errores (< 1 %); throughput (≥ 600 peticiones/s en el perfil nominal y ≥ 1.200 en el de pico); CPU de la API (< 75 %); uso del pool de conexiones a la base de datos (< 80 %).               |
| **Herramientas**                       | k6 para generar la carga; Grafana para monitorear el backend y la base de datos.                                                                                                                                                         |
| **Criterio de aprobación**             | Todas las métricas cumplen su umbral en los dos perfiles. Si alguna falla, el resultado es "no aprobado" y el reporte indica en qué momento empezó la degradación y qué recurso se saturó.                                                 |

**Por qué 5.000 y 10.000 usuarios.** Suponemos 500.000 usuarios activos, de los cuales el 1 % usa la aplicación al mismo tiempo en una hora normal (5.000) y el 2 % en el pico de los días de pago (10.000). Con una espera promedio de 7,5 segundos, cada usuario virtual hace unas 0,13 consultas por segundo; de ahí salen los throughput mínimos de la ficha. En un proyecto real estos números se toman de las métricas de producción, por ejemplo del pico de sesiones concurrentes de la última quincena.

El escenario 2 describe un volumen de un millón de conectados. CP-NF-001 es la prueba base que corre antes de cada versión; el mismo script, con generación de carga distribuida, sirve para reproducir ese escenario.

El script queda versionado en el repositorio junto al código, para que cada versión del sistema tenga su prueba de rendimiento. Los umbrales (`thresholds`) hacen que k6 termine con error si no se cumplen, y así el pipeline puede bloquear la versión. Se ejecuta con `k6 run -e PERFIL=nominal -e BASE_URL=<url de preproducción> saldo.js`.

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';

// Cuentas sintéticas de QA: [{ "cuentaId": "...", "token": "..." }, ...]
const usuarios = new SharedArray('usuarios', () =>
  JSON.parse(open('./usuarios-qa.json')),
);

const perfiles = {
  nominal: { usuarios: 5000, p95: 2000, p99: 3000 },
  pico: { usuarios: 10000, p95: 3000, p99: 5000 },
};
const perfil = perfiles[__ENV.PERFIL || 'nominal'];

export const options = {
  stages: [
    { duration: '5m', target: perfil.usuarios }, // subida gradual
    { duration: '15m', target: perfil.usuarios }, // carga sostenida
    { duration: '2m', target: 0 }, // bajada
  ],
  thresholds: {
    http_req_duration: [`p(95)<${perfil.p95}`, `p(99)<${perfil.p99}`],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const u = usuarios[(__VU - 1) % usuarios.length];
  const res = http.get(`${__ENV.BASE_URL}/v1/cuentas/${u.cuentaId}/saldo`, {
    headers: { Authorization: `Bearer ${u.token}` },
    tags: { name: 'GET /v1/cuentas/{id}/saldo' },
  });

  check(res, {
    'estado 200': (r) => r.status === 200,
    'balance numérico': (r) => typeof r.json('balance') === 'number',
  });

  sleep(5 + Math.random() * 5); // tiempo de lectura: entre 5 y 10 s
}
```

# Parte 4. Análisis crítico

## 4.1 ¿Puede una prueba E2E pasar aunque exista un error en la API?

Sí. La prueba E2E verifica lo que el usuario ve y hace, y la interfaz puede ocultar el error o simplemente no tocarlo. Algunos casos concretos en PagosYa:

- **El front-end disimula el dato.** Si la API devuelve `balance` vacío (escenario 3) y la pantalla muestra $0 por defecto, una E2E que solo verifica que "se ve un saldo" pasa.
- **La interfaz no usa ese campo.** La API puede devolver una fecha con la zona horaria equivocada que la app no muestra, pero que sí consumen las empresas integradoras.
- **La E2E no recorre ese camino.** Cubre el flujo principal y unos pocos alternos. Un error con un token vencido, con saldo insuficiente o en un endpoint que solo usan los integradores queda fuera.
- **Las aserciones son débiles.** Si la E2E verifica el mensaje "Transferencia exitosa" y no el saldo final, una API que confirma sin guardar el crédito la deja pasar.

Las dos pruebas se complementan: la E2E confirma que el recorrido funciona y la de API confirma que el contrato se cumple en todos sus casos. Por costo y estabilidad conviene tener muchas pruebas de API y pocas E2E, concentradas en los flujos críticos.

## 4.2 ¿Puede una prueba funcional pasar y aun así fallar en producción?

Sí, y es frecuente. Una prueba funcional aprobada dice que la regla de negocio está bien implementada en las condiciones que se probaron. Producción cambia varias de esas condiciones, como muestra la tabla 16.

: **Tabla 16.** Diferencias entre el ambiente de pruebas y producción que explican fallas.

| Diferencia         | Ejemplo en PagosYa                                                                                                                         |
|----------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Configuración      | Una variable de entorno, una credencial o un certificado distinto en producción (escenario 5).                                              |
| Volumen de carga   | Con un usuario el saldo responde en 300 ms; con un millón de conectados tarda 8 s (escenario 2).                                            |
| Datos reales       | Nombres con tildes o ñ, montos de muchas cifras y cuentas con años de movimientos que vuelven lenta una consulta.                           |
| Servicios externos | El sandbox de la pasarela responde rápido y aprueba todo; la pasarela real tiene latencias, mantenimientos y respuestas no documentadas.     |
| Dispositivos       | Se probó en Chrome de escritorio y el fallo aparece en Safari para iOS (escenario 4).                                                       |
| Concurrencia       | Dos peticiones simultáneas sobre la misma cuenta pueden producir un doble débito que nunca aparece al probar una petición a la vez.          |

La distancia se reduce con ambientes lo más parecidos posible a producción, lo que exige gestionar su configuración, con pruebas no funcionales y de compatibilidad, con pruebas de humo después de cada despliegue y con monitoreo en producción.

## 4.3 ¿Qué tipo de prueba ejecutaríamos primero en un pipeline CI/CD?

Las **pruebas unitarias**, junto con el **análisis estático**: lint, análisis de seguridad del código y búsqueda de secretos y dependencias vulnerables. Corren en pocos minutos, no necesitan un ambiente desplegado y atrapan buena parte de los errores antes de construir el artefacto. Si fallan, el pipeline se detiene sin gastar tiempo en pruebas más costosas.

Si nos limitamos a los tipos de este taller, que no incluye las unitarias, las primeras serían las de API y de integración. Y en cada ambiente, la primera prueba después de desplegar es siempre la de humo.

El orden completo va de lo rápido y barato a lo lento y costoso, como muestran la figura 3 y la tabla 17.

![**Figura 3.** Orden de las pruebas en el pipeline de PagosYa.](figuras/03-pipeline-cicd.png)

: **Tabla 17.** Etapas del pipeline, tiempo objetivo y consecuencia de una falla.

| Etapa                  | Pruebas                                                     | Tiempo objetivo                                              | Si falla                          |
|--------------------------------------------|------------------------------------------------------------------------|------------------------------------------------|------------------------------------|
| 1. Verificación rápida | Análisis estático, unitarias, secretos y dependencias       | Menos de 10 minutos                                          | Se bloquea el merge               |
| 2. Build               | Construcción del artefacto versionado                       | Menos de 5 minutos                                           | Se bloquea el merge               |
| 3. Integración         | INT-01 a 03, API-01 a 03 y contratos                        | Menos de 15 minutos                                          | Se bloquea el merge               |
| 4. Ambiente QA         | HUM-01 y 02, regresión E2E, COM-01 y 02                      | Menos de 45 minutos                                          | La versión no avanza              |
| 5. Preproducción       | CP-NF-001, pruebas de seguridad dinámicas, UAT (ACE-01 y 02) | Horas; el rendimiento corre cada noche y antes de cada versión | La versión no sale a producción   |
| 6. Producción          | Despliegue canario, HUM-01 y 02, monitoreo                  | Minutos                                                      | Rollback automático               |

# Gestión de la configuración

Varios problemas del taller, en especial el escenario 5 y la pregunta 4.2, no se resuelven agregando pruebas. Se resuelven controlando qué versión del sistema, de su configuración y de sus pruebas está en cada ambiente. Para PagosYa proponemos lo siguiente.

## Elementos de configuración

: **Tabla 18.** Elementos de configuración de PagosYa y cómo se controlan.

| Elemento                   | En PagosYa                              | Cómo se controla                                                                                                                                                          |
|----------------------------------------|--------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| Código fuente              | Web, app móvil y backend                | Git con ramas cortas y pull request revisado. Cada versión se etiqueta con versionado semántico (por ejemplo, v2.4.0).                                                     |
| Pruebas automatizadas      | Unitarias, API, E2E y scripts de k6     | En el mismo repositorio y con la misma versión del código que prueban.                                                                                                     |
| Contrato de la API pública | `openapi.yaml`                          | Versionado. Un cambio incompatible exige una versión mayor (`/v2`) y aviso previo a los integradores.                                                                      |
| Esquema de base de datos   | Migraciones                             | Scripts numerados (Flyway o Liquibase) que se aplican igual en todos los ambientes.                                                                                        |
| Configuración por ambiente | URLs, límites, banderas de funcionalidad | Archivos versionados por ambiente. Los secretos (llaves de la pasarela y del proveedor de SMS, llave de firma de tokens) van en un gestor de secretos, nunca en el repositorio. |
| Datos de prueba            | Usuarios y saldos sintéticos            | Scripts de siembra versionados que restauran el estado inicial antes de cada ejecución.                                                                                    |
| Artefactos                 | Imagen del backend, APK e IPA           | Se construyen una sola vez, se identifican con la versión y el hash del commit y se promueven entre ambientes sin recompilar.                                               |
| Pipeline                   | Etapas, umbrales y aprobaciones         | Definido como código en el mismo repositorio.                                                                                                                             |

## Ambientes

: **Tabla 19.** Ambientes de PagosYa.

| Ambiente      | Propósito                            | Servicios externos                                     | Datos                                      | Pruebas que corren                                          |
|--------------------------------|--------------------------------------|--------------------------------------------|--------------------------------------|------------------------------------------------|
| Desarrollo    | Trabajo diario de cada desarrollador | Simulados con WireMock                                 | Sintéticos mínimos                         | Unitarias y de API locales                                   |
| QA            | Verificar cada versión candidata     | Pasarela y SMS en sandbox                              | Sintéticos y restaurables                  | Humo, integración, API, E2E, exploratorias y compatibilidad  |
| Preproducción | Ensayar la salida a producción       | Sandbox o ambiente de certificación de cada proveedor  | Volumen similar a producción, anonimizado  | Rendimiento, seguridad y aceptación (UAT)                   |
| Producción    | Atender a los usuarios               | Reales                                                 | Reales                                     | Humo con cuenta sintética y monitoreo                       |

## Prácticas de control

- **Línea base por versión.** Cada salida a producción queda registrada como un conjunto: commit, artefacto, migraciones, configuración y resultados de pruebas. Es lo que permite volver a un estado conocido.
- **Control de cambios.** Nada llega a la rama principal sin pull request, revisión de otra persona y pipeline en verde. La rama está protegida.
- **Construir una vez, desplegar muchas.** Lo que se probó en QA y preproducción es exactamente lo que llega a producción. Entre ambientes solo cambia la configuración inyectada, y esa configuración también está versionada.
- **Despliegue reversible.** Despliegue canario o blue-green, prueba de humo automática y rollback a la línea base anterior si algo falla.
- **Auditoría.** Cada despliegue registra versión, autor, fecha, aprobaciones y resultados de pruebas. Ante un incidente como el del escenario 5, responder "qué cambió" toma minutos.

Aplicado al escenario 5: con la configuración versionada, la diferencia entre preproducción y producción habría aparecido en la revisión del cambio, y con la prueba de humo automática el rollback habría ocurrido antes de que los usuarios lo notaran.

# Matriz de trazabilidad

La matriz cruza cada funcionalidad del enunciado con las pruebas que la cubren. La usamos para comprobar que ninguna funcionalidad quedara sin pruebas y que las de mayor riesgo tuvieran varios tipos de prueba encima. Cada celda indica el número de la prueba del tipo de la columna: un 2 en la columna INT corresponde a INT-02.

: **Tabla 20.** Matriz de trazabilidad entre funcionalidades y pruebas.

| Funcionalidad              | FUN  | NFU  | INT  | E2E  | API     | ACE  | HUM  | EXP  | COM  | Escenarios y casos                          |
|----------------------------------------|------------|------------|------------|------------|----------------|------------|------------|------------|------------|------------------------------------------------|
| Registro de usuarios       | 1    |      |      | 1    |         |      |      |      | 1    | CP-E2E-001                                  |
| Login con OTP              | 2    | 2    | 2    | 1, 2 | 3       |      | 1    | 2    | 1, 2 | Escenario 5, CP-E2E-001                     |
| Consulta de saldo          |      | 1    |      | 1    | 1, 3    |      | 2    |      |      | Escenarios 2 y 3, CP-NF-001                 |
| Transferencias             | 3    |      | 3    | 1    | 2       | 1    |      | 1    | 1    | Escenario 1, CP-FUN-001, CP-FUN-002, CP-E2E-001 |
| Pago de servicios públicos | 4    | 3    | 1    | 2    |         | 2    |      | 2    | 1    | Escenario 4                                 |
| Historial de transacciones | 5    |      | 3    | 1, 2 |         |      |      |      |      | CP-FUN-001, CP-E2E-001                      |
| Notificaciones             |      |      | 2    | 2    |         | 1    |      |      | 2    | CP-FUN-001, CP-E2E-001                      |
| API pública                |      | 1    |      |      | 1, 2, 3 |      |      |      |      | Escenario 3                                 |
| Aplicaciones web y móvil   |      |      |      | 1, 2 |         |      |      | 1, 2 | 1, 2 | Escenario 4                                 |

Todas las funcionalidades quedan cubiertas por al menos dos tipos de prueba. Las de mayor riesgo, login con OTP y transferencias, tienen ocho y siete tipos distintos, respectivamente, además de casos de prueba diseñados en detalle.

# Conclusiones

Los cinco escenarios de la Parte 2 muestran que cada falla la detecta un tipo de prueba distinto: la transferencia que no se refleja, una de integración; el saldo lento, una de rendimiento; el `balance` vacío, una de contrato de API; el botón de Safari, una de compatibilidad; y el login roto en producción, una de humo. Ningún tipo reemplaza a los demás, así que la estrategia tiene que combinarlos según el riesgo de cada funcionalidad.

En PagosYa el riesgo más grave es el dinero inconsistente: una transferencia a medias o un pago cobrado dos veces. Por eso les dimos más peso a las pruebas de integración y de API, y a propiedades como la atomicidad, la idempotencia y la conservación de los saldos, que una prueba de interfaz no alcanza a verificar.

El escenario 5 deja otra lección: probar bien antes de desplegar no sirve de mucho si lo que llega a producción es distinto de lo que se probó. La gestión de la configuración, con artefactos inmutables, configuración versionada, líneas base y rollback, es lo que mantiene válidos los resultados de las pruebas en producción, y la prueba de humo es la última verificación de que así fue.
