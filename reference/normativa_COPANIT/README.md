# Referencias COPANIT / DGNTI — bloques y materiales de construcción (Panamá)

Índice de reglamentos técnicos (RT, obligatorios) y normas DGNTI-COPANIT (voluntarias) para que técnicos y profesionales de la construcción **verifiquen los estándares** de los materiales, en particular el bloque hueco de concreto (CMU).

> **Referencia principal:** [`copanit_cumplimiento.md`](copanit_cumplimiento.md) — investigación verificada (2026-10-23) con marcas **[V]** (verificado en fuente primaria) / **[I]** (inferencia), URLs oficiales y tabla de cumplimiento por material. Léase primero.
>
> **Procedencia:** copiado del CDE `aec-bim-cad/PROJECTS/parvis-house` (`05_Resources/08_Research_Notes`). Los PDF son copias locales de conveniencia; **la fuente autorizada es MICI / Gaceta Oficial** (URLs abajo).
>
> **Límite honesto:** esto es material de referencia y verificación, **no** un dictamen de cumplimiento certificado ni sustituto del release del ingeniero/estructuralista. La aplicabilidad y el diseño final requieren revisión profesional.

## Hallazgos clave de verificación

- **Bloque CMU (RT DGNTI-COPANIT 48-2001):** el formato **4"×18" / 6"×18" es solo NO estructural** (Tabla 3; ≥ 600 psi promedio / ≥ 500 individual). El bloque **estructural** (≥ 1900 psi promedio / ≥ 1600 individual, paredes ≥ 22.2 mm) existe **solo en longitud 16"** (Tabla 6). Los muros confinados que cuentan en el índice de densidad de pared (REP-2021 §7.2.4/§7.3) deben usar bloque estructural 4"×16" o 6"×16". Evidencia: informes UTP-LEM 2021 de Adoblock ≈ 70.3 kg/cm² (4") y 53.3 kg/cm² (6"), clasificados "no estructural".
- **Cemento (RT DGNTI 90-2024, antes RT 90-2019):** requiere **certificado de conformidad DGNTI** contra **DGNTI-COPANIT 5-2019** (cemento hidráulico). G.O. 30242 (24-mar-2025).
- **Error de cita en REP-2021 §7.6.1.3:** cita "DGNTI-COPANIT-15-77-1999" para agregados, pero ese número es el RT de **oxígeno industrial**. La norma de agregados es **DGNTI-COPANIT 15-2006** (o ASTM C33).
- **Acero de refuerzo:** REP-2021 §7.6.1.2 exige **ASTM A615 / A706**, fy ≥ 280 MPa (la norma COPANIT 153-1978 está obsoleta). Pedir certificado de laminación por lote.
- **Ensayo de bloques:** COPANIT 163-2001 (muestreo/ensayo de unidades de mampostería); laboratorio UTP-LEM o acreditado CNA por lote.

## Índice de archivos

### Bloques y materiales (núcleo)

| Archivo | Designación / alcance | Tipo | Fuente oficial |
| --- | --- | --- | --- |
| `COPANIT_RT48-2001_Bloques_huecos_concreto_MICI.pdf` | RT DGNTI-COPANIT 48-2001 — bloques huecos de concreto, estructural/no estructural (Tablas 1,3,4,6,7,8) | RT obligatorio | [MICI](https://mici.gob.pa/wp-content/uploads/2021/12/48rt-dgnti-copanit-48-2001.pdf) |
| `COPANIT_RT90-2019_Evaluacion_conformidad_cemento_MICI.pdf` | RT DGNTI-COPANIT 90-2019 — evaluación de conformidad del cemento | RT obligatorio | [MICI](https://mici.gob.pa/wp-content/uploads/2021/12/88rt-dgnti-copanit-90-2019.pdf) |
| `COPANIT_RT90-202X_borrador_primera_revision_cemento_MICI.pdf` | Borrador 1.ª revisión → RT DGNTI 90-2024 (G.O. 30242) | Borrador RT | [MICI](https://mici.gob.pa/wp-content/uploads/2024/04/EVALUACION-DE-CONFORMIDAD-PARA-LA-COMERCIALIZACION-DE-CEMENTO.pdf) |
| `COPANIT_UTP_LEM_CEI02-0498A-2021_Bloque_4x18_Adoblock.pdf` | Informe UTP-LEM CEI 02-0498 A-2021 — bloque 4"×18" (≈70.3 kg/cm², no estructural) | Ensayo laboratorio | [Adoblock/UTP](https://adoblockpanama.com/wp-content/uploads/2022/06/Informe-UTP-Bloque-de-4.pdf) |
| `COPANIT_UTP_LEM_CEI02-0498B-2021_Bloque_6x18_Adoblock.pdf` | Informe UTP-LEM CEI 02-0498 B-2021 — bloque 6"×18" (≈53.3 kg/cm², no estructural) | Ensayo laboratorio | [Adoblock/UTP](https://adoblockpanama.com/wp-content/uploads/2022/06/Informe-UTP-Bloque-de-6.pdf) |
| `COPANIT_Adoblock_Ficha_bloque_10x20x45.pdf` | Ficha producto bloque 10×20×45 cm NE (4"×8"×18") | Ficha producto | [Adoblock](https://adoblockpanama.com/wp-content/uploads/2021/06/Ficha-tecnica-de-bloque-4-.pdf) |
| `COPANIT_Adoblock_Ficha_bloque_15x20x45.pdf` | Ficha producto bloque 15×20×45 cm NE (6"×8"×18") | Ficha producto | [Adoblock](https://adoblockpanama.com/wp-content/uploads/2021/06/Ficha-tecnica-de-bloque-6-.pdf) |
| `COPANIT_RT15-77-1999_Oxigeno_(citado_por_error_en_REP_7.6.1.3).pdf` | RT DGNTI-COPANIT 15-77-1999 — oxígeno industrial (citado por error en REP para agregados) | RT (contexto del error) | Lista MICI RT |
| `COPANIT_MICI_Catalogo_Normas_Tecnicas_2024.pdf` | Catálogo de normas técnicas voluntarias + precios (FDGNTI.DN.05) | Catálogo | [MICI](https://mici.gob.pa/wp-content/uploads/2024/02/Catalogo-de-Normas-Tecnicas-y-Precio-2024-Actualizado.pdf) |
| `COPANIT_MICI_Catalogo_Normas_Tecnicas_2021.pdf` | Catálogo de normas técnicas 2021 (incluye COPANIT 15-2006 agregados) | Catálogo | [MICI](https://mici.gob.pa/wp-content/uploads/2021/12/catalogo-de-normas-tecnicas-2021xlsx.pdf) |
| `COPANIT_MICI_Lista_RTCA_2026-04-10.pdf` | Lista de reglamentos técnicos centroamericanos (RTCA) 10-04-2026 | Lista RTCA | [MICI](https://mici.gob.pa/wp-content/uploads/2026/04/3.-Lista-de-Reglamentos-Tecnicos-Centroamericanos-10.04.2026.pdf) |

### Contexto MEP / otros (no bloques/materiales, incluidos para cobertura)

| Archivo | Designación / alcance | Tipo | Fuente oficial |
| --- | --- | --- | --- |
| `COPANIT_JTIA_Res035-2023_RIE_NFPA70-2020_GO29955-A.pdf` | Res. JTIA 035-2023 — adopta NFPA 70-2020 (RIE), G.O. 29955-A | Resolución JTIA | [ASEP](https://asep.gob.pa/wp-content/uploads/electricidad/reglamentaciones/normas_tecnicas/reglamento_instalaciones/res035.pdf) |
| `COPANIT_RT58-80R_Tubos_acero_ligero_conductores_MICI.pdf` | RT DGNTI-COPANIT 58 — tubos de acero ligero para conductores eléctricos | RT obligatorio | [MICI](https://mici.gob.pa/wp-content/uploads/2024/03/DGNTI_COPANIT-58.pdf) |
| `COPANIT_RT35-2019_Descarga_efluentes_cuerpos_agua_MICI.pdf` | RT DGNTI-COPANIT 35-2019 — efluentes a cuerpos de agua | RT | [MICI](https://mici.gob.pa/wp-content/uploads/2021/12/35rt-dgnti-copanit-35-2019.pdf) |
| `COPANIT_RT39-2000_Descarga_efluentes_alcantarillado_MICI.pdf` | RT DGNTI-COPANIT 39-2000 (→ DGNTI 39-2023) — efluentes a alcantarillado | RT | [MICI](https://mici.gob.pa/wp-content/uploads/2021/12/39rt-dgnti-copanit-39-2000.pdf) |
| `COPANIT_RT78-1-2003_Medidores_agua_potable_MICI.pdf` | RT DGNTI-COPANIT 78:1-2003 — medidores de agua potable | RT | [MICI](https://mici.gob.pa/wp-content/uploads/2021/12/78rt-dgnti-copanit-78-1-2003.pdf) |

## Cómo verificar un material

1. Ubicar el material en la tabla de cumplimiento por material de `copanit_cumplimiento.md` (Q3).
2. Confirmar si tiene **RT obligatorio** (bloque 48, cemento 90, conduit acero 58) o solo **norma voluntaria** + requisito del código (REP/RIE vía ASTM/ACI/NFPA).
3. Contrastar la especificación del proyecto contra el requisito (p. ej. bloque estructural 4"×16" ≥ 1900 psi área neta).
4. Exigir evidencia: certificado de conformidad (cemento), certificado de laminación (acero), o **informe de ensayo UTP/CNA por lote** (bloque, COPANIT 163-2001).
5. Verificar contra la **fuente oficial** (URLs arriba); el PDF local es copia de conveniencia.

## Relación con el toolkit

- Normativa estructural/antisísmica: [`../normativa_REP/`](../normativa_REP/) (REP-2021, Gaceta 29594-A).
- Los keynotes del modelo semilla CMU (`inc/ifc-visor.php`, K01–K14) citan REP-2021 y RT DGNTI-COPANIT 48-2001; esta carpeta da la fuente para verificarlos.
- Misión: democratizar el acceso a detalles de construcción tradicional en bloques, con soporte antisísmico y buenas prácticas actualizadas.
