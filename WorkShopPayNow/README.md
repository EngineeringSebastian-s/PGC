# Taller PagosYa: tipos de prueba

Estrategia de pruebas para **PagosYa**, una plataforma fintech con registro, login con OTP, consulta de saldo,
transferencias, pago de servicios, historial, notificaciones y API pública. El documento identifica las pruebas por
tipo, analiza cinco escenarios de falla, diseña cuatro casos de prueba completos y cierra con análisis crítico,
gestión de la configuración y una matriz de trazabilidad.

**Autores:** Valentina Villada Rendón, Sebastián López

## Entregables

| Archivo                                      | Qué es                                                          |
|----------------------------------------------|-----------------------------------------------------------------|
| `Taller_PagosYa_Pruebas.pdf`                 | Documento final para entregar (31 páginas, con marcadores)      |
| `Taller_PagosYa_Pruebas.docx`                | La misma versión en Word, con índice actualizable               |
| `Taller_PagosYa_Pruebas.md`                  | Fuente del documento; el DOCX y el PDF se generan a partir de él |
| `figuras/`                                   | Diagramas de arquitectura, secuencia de transferencia y pipeline |
| `Ejercicio _PagosYa_ (Pruebas y Gestión).pdf` | Enunciado del ejercicio                                         |

## Contenido

| Sección                      | Qué contiene                                                                                   |
|------------------------------|------------------------------------------------------------------------------------------------|
| Introducción                 | Sistema, alcance, supuestos (límites, OTP, datos de QA), riesgos R1–R6 y tipos de prueba        |
| Parte 1                      | 24 pruebas en nueve tipos (FUN, NFU, INT, E2E, API, ACE, HUM, EXP, COM) con criterio y prioridad |
| Parte 2                      | Cinco escenarios: tipo de prueba, ejecución, validaciones y causas probables                   |
| Parte 3                      | CP-FUN-001, CP-FUN-002, CP-E2E-001 y CP-NF-001 (con script de k6)                              |
| Parte 4                      | E2E frente a errores de API, fallas en producción y orden de pruebas en el pipeline CI/CD      |
| Gestión de la configuración  | Elementos de configuración, ambientes y prácticas de control                                  |
| Matriz de trazabilidad       | Funcionalidades frente a tipos de prueba, escenarios y casos                                   |

## Regenerar el DOCX y el PDF

```powershell
cd WorkShopPayNow
./build/generar.ps1                 # diagramas, DOCX, índice y PDF
./build/generar.ps1 -SinDiagramas   # reutiliza las figuras existentes
./build/generar.ps1 -SinPdf         # solo el DOCX, sin abrir Word
```

| Paso | Herramienta                 | Archivo                                    |
|------|-----------------------------|--------------------------------------------|
| 1    | Mermaid CLI (`mmdc`)        | `build/diagramas/*.mmd` → `figuras/*.png`  |
| 2    | Python                      | `build/plantilla.py` → `build/plantilla.docx` (estilos, encabezado y pie) |
| 3    | pandoc + filtro Lua         | `build/portada.lua` (portada e índice)     |
| 4    | Python                      | `build/postproceso.py` (tablas y propiedades del archivo) |
| 5    | Microsoft Word              | Actualiza el índice y exporta el PDF       |

| Necesita        | Verificado con   |
|-----------------|------------------|
| PowerShell 7    | 7.7.0            |
| pandoc 3        | 3.14             |
| Python 3.11+    | 3.15.0           |
| Mermaid CLI     | 12.2.0           |
| Microsoft Word  | 16.0 (Windows)   |

> No pases un formateador de Markdown (dprint, rumdl, Prettier) sobre `Taller_PagosYa_Pruebas.md`: la cantidad de
> guiones en el separador de cada tabla define el ancho de sus columnas en el DOCX.
