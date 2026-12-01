# Detalle de construcción — Matemática de mezclas de concreto en obra (a mano y en mezcladora)

Dosificación práctica en unidades de campo: **sacos, carretillas, paladas y tanques de 5 galones**. Pensado para que el técnico o profesional pueda preparar la mezcla en obra y verificar contra el código.

> **Referencia de misión:** democratizar los detalles de construcción tradicional en bloques, con soporte antisísmico (REP-2021) y buenas prácticas.
>
> **Límite honesto (importante):** las proporciones nominales por volumen (1:2:3, etc.) son **práctica tradicional de campo, aproximadas**. NO garantizan resistencia por sí solas. El concreto estructural debe cumplir **REP-2021 §7.6.1.1: f'c ≥ 21 MPa (210 kg/cm² / 3000 psi) a 28 días, ACI 318-19**, con diseño de mezcla aprobado, relación agua/cemento controlada y **ensayo de cilindros (COPANIT 36-1973 / ASTM C39)**. El mezclado a mano **no es preferido para concreto estructural**. Esto es guía educativa, no un diseño de mezcla sellado.

## 1. Unidades de campo (base del proyecto)

| Unidad | Equivalencia | Nota |
| --- | --- | --- |
| **Saco de cemento** | 42.5 kg ≈ **29.5 L sueltos** (0.0295 m³) | Densidad suelta ~1440 kg/m³. Base del proyecto (Argos / HOPSA 42.5 kg). |
| **Carretilla** | 5 ft³ = **141.6 L** (0.1416 m³) | Carretilla de construcción nominal 5 ft³ (ref. Do it Center). **Calibrar a capacidad rasa real.** |
| **Tanque / balde 5 gal** | 5 US gal = **18.93 L** | Medida de agua. 1 gal US = 3.785 L. |
| **Palada** | ≈ **4 L** (nominal) | **Valor aproximado a calibrar en obra.** 1 carretilla 5 ft³ ≈ 35 paladas de ~4 L. |
| **m³ de concreto** | 1000 L | Volumen húmedo compactado en obra. |

> La carretilla y la palada varían mucho; **calibrar** (llenar rasa y contar) antes de dosificar. El saco y el tanque de 5 gal son las medidas más confiables.

## 2. Mezclas nominales (por volumen suelto)

| Aplicación | Proporción cemento : arena : piedra | Resistencia objetivo | Nota |
| --- | --- | --- | --- |
| Concreto cimentación / losa (proyecto) | **1 : 2 : 3** | ~3000 psi / 21 MPa (verificar) | Base del modelo semilla; w/c 0.50 provisional. |
| Concreto pobre / limpieza | 1 : 3 : 6 | ~1000–1500 psi | No estructural. |
| Mortero de pega (bloque) | Ver §6 | Tipo N/S/M (ASTM C270) | Proporciones requieren especificación de mampostería aprobada. |
| Grout de relleno de celdas CMU | Mezcla aparte | 3000 psi base | **No reusar 1:2:3 sin diseño de grout aprobado** (fluidez, tamaño de agregado). |

## 3. El método (matemática)

**Proporción por volumen suelto 1:2:3:** 1 parte cemento + 2 partes arena + 3 partes piedra.
- Por cada **saco (29.5 L sueltos)** → arena = 2 × 29.5 = **59 L**; piedra = 3 × 29.5 = **88.5 L**.
- **Agua por saco** = w/c × masa de cemento = 0.50 × 42.5 kg = **21.25 L** ≈ **1.12 tanques de 5 gal**.
- Los ingredientes sueltos (~1.6× el volumen húmedo) se compactan al mezclar; el rendimiento real se verifica en obra.

**Relación agua/cemento (w/c):** controla la resistencia. w/c 0.50 es provisional para ~3000 psi; **más agua = menos resistencia**. Corregir por humedad de los agregados (arena húmeda aporta agua).

## 4. Ejemplo verificado — batch del proyecto (12 sacos ≈ 1.3 m³)

Datos anclados al modelo semilla (`inc/ifc-visor.php`, sitio 1:2:3):

| Material | Cantidad | En unidades de campo |
| --- | --- | --- |
| Cemento | **12 sacos × 42.5 kg = 510 kg** | 12 sacos |
| Arena | **0.71 m³** | ≈ **5 carretillas** (5 ft³) |
| Piedra | **1.06 m³** | ≈ **7.5–8 carretillas** |
| Agua (w/c 0.50) | **255 L** | ≈ **13.5–14 tanques de 5 gal** |
| Concreto producido | ≈ **1.30 m³** neto (1.37 m³ con 5%) | — |

### En mezcladora (trompo) — batch por saco
- Mezcladora pequeña: típicamente **1 saco por batch** (verificar capacidad del tambor; no exceder ~2/3).
- Por batch de 1 saco: arena ≈ 0.42 carretilla (≈ 15 paladas), piedra ≈ 0.62 carretilla (≈ 22 paladas), agua ≈ 1.12 tanques 5 gal (21.25 L).
- Orden: parte del agua → piedra → arena → cemento → resto del agua. Mezclar 2–3 min tras el último material.

### A mano — batch pequeño (1–2 sacos)
- Plataforma limpia e impermeable. Medir arena/piedra en carretillas o paladas calibradas.
- Por saco: arena ≈ 15 paladas, piedra ≈ 22 paladas (nominal 4 L/palada).
- Mezclar en seco cemento+arena hasta color uniforme, agregar piedra, luego agua **gradual** (medida en tanques 5 gal) hasta consistencia. No añadir agua extra sin control.
- **Solo con aprobación del ingeniero** y plan de calidad; no preferido para estructural.

## 5. Tablas rápidas

### Por saco de cemento (1:2:3, w/c 0.50)

| Material | Volumen | Carretillas (5 ft³) | Paladas (~4 L) | Tanques 5 gal |
| --- | --- | --- | --- | --- |
| Cemento | 29.5 L | — | — | — |
| Arena | 59 L | 0.42 | ≈ 15 | — |
| Piedra | 88.5 L | 0.62 | ≈ 22 | — |
| Agua | 21.25 L | — | — | 1.12 |

### Por m³ de concreto (base 12 sacos / 1.30 m³ ≈ 9.2 sacos/m³)

| Material | Cantidad | Carretillas | Tanques 5 gal |
| --- | --- | --- | --- |
| Cemento | ≈ 9.2 sacos (391 kg) | — | — |
| Arena | ≈ 0.55 m³ | ≈ 3.9 | — |
| Piedra | ≈ 0.81 m³ | ≈ 5.8 | — |
| Agua (w/c 0.50) | ≈ 196 L | — | ≈ 10.4 |

> Valores nominales derivados de la base del proyecto; **verificar rendimiento y resistencia en obra**. Las paladas son subdivisión aproximada de la carretilla (calibrar).

## 6. Mortero de pega (bloque CMU)

- **Premix (preferido):** sacos de mortero premezclado de fábrica 40 kg, rendimiento provisional **0.014 m³/saco**; agua según fabricante. Para 0.068 m³ (base del proyecto) ≈ 5 sacos.
- **Batch en obra (base del proyecto):** 2 sacos × 42.5 kg cemento + 0.08 m³ arena de mampostería limpia; agua a trabajabilidad aprobada. **Tipo N/S/M según ASTM C270 / REP §7.6.1.4**; proporciones exactas requieren especificación aprobada.
- Calibrar cajas/baldes, considerar humedad de la arena, aprobar batch de prueba. A mano solo si el plan de calidad lo permite; mezcladora preferida.

## 7. Pedidos en camión mezclador (concreto premezclado / ready-mix)

Para concreto estructural, el **camión mezclador (transit mixer / "olla")** con mezcla diseñada por el proveedor es el método preferido (el modelo semilla lo lista como método especificado).

### Qué especificar al pedir
- Resistencia: **f'c 21 MPa (210 kg/cm² / 3000 psi) a 28 días**, ACI 318-19 (REP-2021 §7.6.1.1).
- Slump / consistencia según colocación, tamaño máximo de agregado, cemento GU (DGNTI-COPANIT 5-2019), aditivos si aplica.
- Volumen, hora de entrega y método de colocación (descarga directa, bomba, carretilla).

### Pedidos posibles del proyecto (base del modelo semilla)

| Pedido | Neto | Pedido con holgura | Nota |
| --- | --- | --- | --- |
| Cimentación + losa | 1.302 m³ | **1.37 m³ / 1.79 yd³** (+5%) | 3000 psi; cimentación 0.648 m³ + losa 0.654 m³ |
| Grout relleno de celdas CMU | 0.201 m³ | **0.22 m³** (+10%) | Mezcla aparte (fluidez, agregado fino); no reusar 1:2:3 |
| Total planning | 1.503 m³ | **1.58 m³** (+5%) | Separar pedidos salvo una mezcla aprobada común |

### Capacidad del camión y carga mínima
- Camión mezclador estándar: tambor ~**6–8 m³** (nominal; grandes hasta 10–12 m³). Confirmar capacidad real del proveedor.
- **Carga mínima / cargo por carga corta:** muchos proveedores exigen un mínimo o cobran *short-load* por debajo (típicamente ~1–3 m³, **confirmar con el proveedor**). El pedido de 1.37 m³ del proyecto es carga pequeña: combinar vaciados, o usar la alternativa en saco (Argos Concrefacil, ~52 sacos/m³) si no alcanza el mínimo.
- Pedir por **m³** (o yd³); 1 m³ = 1.308 yd³.

### Control en obra (ticket)
- **No añadir agua en obra** sin autorización escrita y corrección del ticket; el agua la controla el proveedor en la mezcla aprobada.
- Verificar ticket: f'c, volumen, hora de carga, slump, aditivos.
- **Ensayo de cilindros por entrega** (COPANIT 36-1973 / ASTM C39) y slump al descargar.
- Colocación antes del fraguado, vibrado/compactación y **curado**.
- Grout de celdas: confirmar fluidez, tamaño de agregado, cleanouts, altura de lift y consolidación.

## 8. Control y verificación (buenas prácticas)

1. **Diseño de mezcla aprobado** para concreto estructural (no solo proporción nominal).
2. **w/c controlado** (medir agua en tanques 5 gal; corregir humedad de agregados).
3. **Calibrar** carretillas y paladas (capacidad rasa).
4. **Ensayo de cilindros** por lote (COPANIT 36-1973 / ASTM C39) para verificar f'c ≥ 21 MPa.
5. **Slump / consistencia**, colocación, vibrado/compactación y **curado**.
6. Cemento **DGNTI-COPANIT 5-2019** con certificado **RT DGNTI 90-2024**; agregados **COPANIT 15-2006 / ASTM C33**.
7. Grout de celdas CMU: diseño aparte (fluidez, agregado fino, cleanouts, lifts, consolidación).

## Fuentes

- Modelo semilla CMU, datos de materiales y métodos de mezclado: `inc/ifc-visor.php` (1:2:3, 12 sacos, w/c 0.50, carretilla 5 ft³, tanque 5 gal = 18.93 L; rendimiento Argos Concrefacil 0.0192 m³/saco, 52 sacos/m³).
- REP-2021 §7.6.1.1 (concreto f'c 21 MPa, ACI 318-19), §7.6.1.4 (mortero): [`../normativa_REP/`](../normativa_REP/).
- COPANIT 5-2019 (cemento), 15-2006 (agregados), 36-1973 (ensayo cilindros), RT 90-2024 (conformidad cemento): [`../normativa_COPANIT/`](../normativa_COPANIT/).
- Ficha Argos Concrefacil 3000 psi (rendimiento declarado): <https://www.argos.com.pa/wp-content/uploads/2025/05/FT-ML-CONCREFACIL.pdf>.
