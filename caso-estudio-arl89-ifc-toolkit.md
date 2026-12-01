# Caso de estudio — ARL-89 IFC Toolkit

**De un modelo IFC a indicadores de mano de obra, cronograma y auditoría: un pipeline de datos de construcción con calidad verificable.**

Autor: Alex Arturo Gutiérrez Mora — arquitecto idóneo (Panamá, JTIA 2019-057-046), ~20 años en arquitectura, coordinación estructural y BIM/VDC. Reposicionamiento hacia coordinación de Monitoreo & Evaluación (M&E) / calidad de datos.

Repositorio público: <https://github.com/413x-4rtur0/ARL-89-ifc-toolkit>

> Nota de honestidad: todas las cifras de este documento se verificaron contra la API de GitHub y el código del repo el 2026-12-01. No se citan métricas de descarga ni de adopción externa porque no existen.

---

## Versión corta (lista para LinkedIn)

La mayoría de los visores IFC abiertos hacen dos cosas bien: mostrar el modelo en 3D y dejar inspeccionar propiedades. Casi ninguno conecta esa geometría con **quién la construye, a qué ritmo y con qué costo** — y menos aún con trazabilidad de datos.

Ese es el vacío que llena el **ARL-89 IFC Toolkit**, un módulo OpenBIM que escribo y mantengo, y que hoy corre **en producción** como source of truth del tooling IFC de un portal WordPress real (ARL-89): visor 3D, documentación viva del modelo, composición de láminas OpenBIM con exportación PDF y auditoría sensible a mano de obra.

Lo que lo vuelve un ejercicio de M&E y no solo de BIM:
- **Calidad de datos de entrada:** ingesta IFC con hash SHA-256 canónico y sembrado idempotente de la base de mano de obra (14 roles, tarifas, productividad).
- **Indicadores derivados:** cantidades, estructura espacial y property sets extraídos del modelo (IfcOpenShell), no cargados a mano.
- **Evaluación de escenarios:** cronograma reactivo con dependencias (topológico, a prueba de ciclos), sustitución multi-oficio y reparto de costo de supervisión; cada escenario se persiste por modelo + usuario para comparar.

Datos verificables, sin humo: repo público desde ago-2026, 13 commits, 0 stars / 0 forks, un solo mantenedor. JavaScript 76.6% / PHP 23.4% (+ Python en el motor de Fase C). Fases A, B y C completas y públicas (Fase C: parse real con IfcOpenShell). Es una herramienta conceptual de revisión, cantidad, planificación y auditoría: **no** reemplaza planos sellados ni revisión de cumplimiento normativo.

Lo que me llevo a M&E: definir indicadores, asegurar la calidad del dato en la ingesta, derivar métricas reproducibles y dejar evidencia auditable de cada decisión. Eso es exactamente lo que hace este pipeline, aplicado a datos de construcción.

#OpenBIM #IFC #BIM #VDC #MonitoreoYEvaluación #CalidadDeDatos #DHIS2 #PowerBI #SQL #Construcción

---

## Caso de estudio extendido (portafolio)

### 1. El problema

En revisión de modelos IFC, la geometría y las propiedades suelen vivir separadas de la información que decide si un proyecto es viable: cuadrillas, productividad, costos y cronograma. El resultado habitual es que las cantidades se exportan a una hoja de cálculo, la mano de obra se estima aparte y el cronograma se arma en otra herramienta — sin trazabilidad entre el modelo y esos números, y sin control de calidad en la ingesta.

### 2. El vacío concreto en el ecosistema

Existen visores IFC abiertos sólidos (basados en `web-ifc` / `three.js`) para visualización 3D e inspección de propiedades. Lo que es escaso es un flujo abierto que:

1. derive **cantidades e inventario de elementos** directamente del IFC (no digitadas),
2. las cruce con una **base de mano de obra** (roles, tarifas, productividad),
3. produzca un **cronograma reactivo con dependencias** y costo de supervisión, y
4. guarde **escenarios comparables por modelo + usuario** con auditoría.

El ARL-89 IFC Toolkit apunta a esa intersección: geometría IFC ↔ datos de mano de obra / costo / cronograma, con calidad de datos verificable.

### 3. Qué construí

Módulo OpenBIM autocontenido, separado del portal WordPress que lo hospeda:

| Capacidad | Implementación |
| --- | --- |
| Visor 3D del modelo | `ifc-viewer.jsx` + `ifc-bridge.js` (three.js / web-ifc, ES module + import map) |
| Documentación viva | `ifc-documentation.jsx`: planos, keynotes, matriz de revisión, auditoría, WBS, cuadrillas, tareas |
| Layout OpenBIM | `ifc-layout.jsx`: composición de láminas, leyendas, exportación PDF (jsPDF) |
| Reportes de compra / mano de obra | `ifc-purchase-report.jsx`, `ifc-client-purchase-report.jsx` |
| Base de mano de obra + REST | `inc/ifc-labor.php`: 14 roles sembrados (por hora vs `base_worker_plus_bonus`), tarifas, productividad, acuerdo, beneficios |
| Motor de modelo + REST | `inc/ifc-visor.php`: parseo/proyección, reprocess, DELETE, mapa de tareas |
| Extracción real de IFC (Fase C) | `scripts/ifc_extract.py` (IfcOpenShell 0.8.5): bounds, estructura espacial, property sets, cantidades, inventario → manifiesto JSON |

**Cronograma reactivo (Fase B):** dependencias con orden topológico a prueba de ciclos; sustitución multi-oficio (multi/helper según `versatility` / `helperFactor`); reparto de costo de supervisión; los oficios bloqueados generan razones de salto explícitas.

**Escenarios:** `PUT/GET /ifc-projects/{id}/scenario` persiste cuadrilla + cronograma por modelo y usuario, habilitando comparación (evaluación) entre alternativas.

### 4. Datos verificables (API de GitHub + código, 2026-12-01)

| Métrica | Valor |
| --- | --- |
| Visibilidad | Público |
| Creado | 2026-08-07 |
| Último push | 2026-12-01 |
| Commits en `main` | 13 |
| Stars / forks | 0 / 0 |
| Mantenedores | 1 persona (2 identidades de GitHub: `413x-4rtur0`, `a2gutierrezmora`) |
| Lenguajes | JavaScript 76.6% (428 222 B) / PHP 23.4% (131 147 B); Python añadido en Fase C (GitHub recalcula el desglose tras el push) |
| Fase A (BD mano de obra + REST) | Completa y pública |
| Fase B (cronograma reactivo + supervisión) | Completa y pública |
| Fase C (parse real IfcOpenShell) | Completa y pública (commit `961f644`; `scripts/ifc_extract.py` en el repo) |

Sin métricas de descarga ni de adopción externa: no existen y no se inventan.

### 5. Uso real en producción

El portal ARL-89 (WordPress, en producción) monta este repositorio como **source of truth** del tooling IFC: `assets/app/ifc-*.jsx`, `assets/ifc-bridge.js`, `inc/ifc-visor.php`, `inc/ifc-labor.php` y `config/*.json` se despliegan al tema `arl89-portal`. Las rutas REST (`/wp-json/arl89/v1`) están protegidas por roles de staff; el cliente usa bearer token. Es un uso interno real, no un producto con adopción externa medida.

### 6. Límites honestos

- Herramienta **conceptual** de revisión, cantidad, planificación y auditoría de mano de obra.
- **No** reemplaza planos sellados, escalas de impresión verificadas ni revisión de cumplimiento normativo.
- La Fase C requiere `ifcopenshell` instalado en el servidor; el extractor se invoca vía `exec` desde PHP.
- Un solo mantenedor; sin comunidad externa (0 stars / 0 forks).

### 7. Qué demuestra para M&E / calidad de datos

Este pipeline es, en la práctica, un flujo de Monitoreo & Evaluación aplicado a datos de construcción:

- **Definición de indicadores:** cantidades, productividad por oficio, costo de supervisión, avance por WBS.
- **Calidad del dato en la ingesta:** hash SHA-256 canónico (normaliza saltos de línea) y sembrado idempotente de la base de mano de obra (`dbDelta`-safe).
- **Métricas reproducibles:** derivadas del modelo vía IfcOpenShell, no digitadas; el mismo IFC produce el mismo manifiesto.
- **Evaluación de alternativas:** escenarios persistidos por modelo + usuario para comparar cuadrillas y cronogramas.
- **Evidencia auditable:** matriz de revisión, auditoría y razones de salto explícitas cuando un oficio está bloqueado.

Esa es la práctica transferible que llevo a roles de coordinación M&E / data-quality: indicadores claros, dato confiable en la entrada, métricas reproducibles y evidencia trazable de cada decisión.

### 8. Enlaces

- Repo: <https://github.com/413x-4rtur0/ARL-89-ifc-toolkit>
- Código de extracción (Fase C): [`scripts/ifc_extract.py`](https://github.com/413x-4rtur0/ARL-89-ifc-toolkit/blob/main/scripts/ifc_extract.py)
- Base de mano de obra: `config/capac-labor.json`
- Motor REST: `inc/ifc-visor.php`, `inc/ifc-labor.php`
