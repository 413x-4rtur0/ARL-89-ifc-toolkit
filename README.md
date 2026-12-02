# ARL-89 IFC Toolkit

A self-contained OpenBIM / IFC review toolkit used by the **ARL-89 live stack**.
This repository is the **source of truth for the IFC tooling** — visor, model
documentation, OpenBIM layout (sheet composition), and labor-sensitive review —
kept separate from the WordPress portal that hosts it.

> Concept tool for model review, quantity, planning and labor audits. It does
> **not** replace sealed drawings, verified print scales, or statutory compliance
> review.

---

## Positioning — a new-market disruption thesis

This project is deliberately a **new-market disruption** (Christensen), not a
sustaining upgrade to enterprise BIM:

- **Non-consumers first.** It serves technicians, master builders and small
  professionals doing traditional block (CMU) construction — people who do *not*
  consume BIM today because it is costly, complex and not localized. Incumbents
  (Autodesk, Bentley, Solibri) optimize for paying enterprise firms and cannot
  serve this niche with a free, open, localized tool without cannibalizing their
  core business. That asymmetry is the opening.
- **The moat is verified localization.** Panama's REP-2021 seismic code (OCR of
  Gaceta 29594-A), COPANIT/DGNTI material standards (RT 48-2001 blocks, RT 90
  cement), and field-level block/concrete details — curated against primary
  sources. A global vendor will not curate the RT 48-2001 16" structural block
  rule or the REP §7.6.1.3 aggregate citation error. That dark, local work is the
  advantage scale metrics do not see. See `reference/` and `config/rep-clauses.json`
  + `config/cmu-details.json`.
- **Democratize knowledge, not liability.** The honest limit is the navigation of
  the innovator's dilemma: open access to verifiable construction knowledge, while
  staying out of the sealed-drawing / engineer-release turf (where the liability
  and the incumbents live).
- **Measure the disruption, not the sustaining game.** Success is technicians
  verifying a mix or a clause on site — not npm downloads, dependents or stars.
  Programs calibrated for scale (e.g. Claude for Open Source) read early disruption
  as "small"; that is the dilemma, not a defect. Real adoption comes from below.

**Open access for the non-consumer:**
- Standalone 3D viewer (no login, no WordPress): `standalone/index.html` →
  <https://413x-4rtur0.github.io/ARL-89-ifc-toolkit/standalone/>
- Lightweight field mode (mobile, Spanish, low-bandwidth: mix calculator + REP
  clause search + CMU details): `standalone/campo.html` →
  <https://413x-4rtur0.github.io/ARL-89-ifc-toolkit/standalone/campo.html>

---

## What this module is

| Capability | File | Notes |
| --- | --- | --- |
| Rendered Babel JSX app entry (tabs) | `assets/app/ifc-tool.jsx` | Tab registry; adds `labordb` etc. |
| 3D model viewer (three.js / web-ifc) | `assets/app/ifc-viewer.jsx` + `assets/ifc-bridge.js` | vanilla ES module bridge (three.js is ESM-only); loaded via import map |
| Documentation & living document UI | `assets/app/ifc-documentation.jsx` | drawings, keynotes, review matrix, audit, WBS, crew/labor, tasks |
| OpenBIM Layout (sheet compositor) | `assets/app/ifc-layout.jsx` | multiple sheets, scheduling, legends, PDF export (jsPDF) |
| Labor / purchase reporting | `assets/app/ifc-purchase-report.jsx`, `ifc-client-purchase-report.jsx` | |
| REST API helper | `assets/app/staff-util.jsx` | bearer token + `arl89/v1` base |
| Labor database + REST (server) | `inc/ifc-labor.php` | roles, rates, productivity, scenarios |
| Model/documentation engine + REST (server) | `inc/ifc-visor.php` | parse projection, reprocess, DELETE, task map |
| Reference data | `config/capac-labor.json`, `config/ifc-task-map.json` | seeded by `inc/ifc-labor.php` |

The live deployment mounts these into the `arl89-portal` WordPress theme at:

```
services/wordpress-arl89/theme/arl89-portal/
  assets/app/ifc-*.jsx          -> assets/app/
  assets/ifc-bridge.js          -> assets/ifc-bridge.js
  inc/ifc-visor.php             -> inc/ifc-visor.php
  inc/ifc-labor.php             -> inc/ifc-labor.php
  config/*.json                 -> config/*.json
```

---

## Architecture at a glance

```
IFC file (.ifc)
   |
   v
inc/ifc-visor.php  :: parse/validate, projection bounds, draw pipeline, reprocess stub
   |
   v  REST /wp-json/arl89/v1  +  window.ARL89_REST / ARL89_TOKEN
   |
assets/app/*.jsx  :: Babel scripts, data-model via window.ARL89_REST
   |
   +-- ifc-viewer.jsx + assets/ifc-bridge.js (three.js/web-ifc, import-map)
   +-- ifc-documentation.jsx  (audit, drawings, review matrix, WBS, tasks)
   +-- ifc-layout.jsx         (sheet composition + PDF export)
```

- **Auth**: routes are protected by `arl89_pa_require_staff` / `manager` roles; the
  client JS uses a bearer token from `localStorage['arl89_token.txt']`.
- **Labor DB**: 14 seeded roles (hourly vs `base_worker_plus_bonus`), rates, and
  productivity (Anexo IA) live in `config/capac-labor.json` and are idempotently
  seeded by `inc/ifc-labor.php` (`dbDelta`-safe; `PRIMARY KEY`/`UNIQUE KEY` each on
  its own line).
- **Reactive schedule (Phase B)**: dependency-aware (topological, cycle-safe),
  multi-occupation substitution (multi/helper at `versatility`/`helperFactor`),
  supervision cost split; blocked trades produce skip reasons.
- **Scenarios**: `PUT/GET /ifc-projects/{id}/scenario` persists crew/schedule per
  model + user.

---

## REST API surface (`/wp-json/arl89/v1`)

| Route | Method | Purpose |
| --- | --- | --- |
| `ifc-projects` | GET/POST | list / create model reviews |
| `ifc-projects/{id}` | GET/PUT | read / update a model review |
| `ifc-projects/{id}/scenario` | GET/PUT | save / restore labor scenario |
| `ifc-projects/{id}/reprocess` | POST | re-derive the projection from the IFC |
| `ifc-projects/{id}` | DELETE | remove a model review |
| `labor/roles` `labor/rates` `labor/productivity` | GET | base labor DB (`ifc-labor.php`) |
| `labor/roles` | PUT | create/home overrides for roles, reset |

---

## Development

- JSX files are transpiled at runtime by the portal's Babel pipeline
  (`template-tools-portal.php` `babel_scripts`). Editing an `.ifc-*.jsx` file here
  is how you change the staff console tooling.
- The 3D bridge is a real ES module; keep `ifc-bridge.js` ES-incompatible detail
  on the `importmap` the portal injects in `inc/render-app.php`.
- PHP: `ifc-visor.php` and `ifc-labor.php` are the only server sides; keep
  `inc/ifc-labor.php` DB changes idempotent.

```bash
# smoke-check PHP syntax after edits:
php -l inc/ifc-visor.php
php -l inc/ifc-labor.php
```

---

## Deploy (into the ARL-89 portal)

1. Pull this repo / the theme subtree on the host.
2. Copy `assets/app/*.jsx`, `assets/ifc-bridge.js` into `wp-content/themes/arl89-portal/`.
3. Copy `inc/ifc-visor.php`, `inc/ifc-labor.php` into `.../arl89-portal/inc/`.
4. Copy `config/*.json` into `.../arl89-portal/config/`.
5. Copy `scripts/ifc_extract.py` into `.../arl89-portal/scripts/`.
6. `php -l`, then re-run the REST/UI smoke tests with a staff bearer token.

No auto-sync is configured; container/file sync is explicit (`docker cp` or git
clone in the container).

---

## Roadmap

- **Phase A** (done) — labor DB + REST backend (`inc/ifc-labor.php`, `config/capac-labor.json`).
- **Phase B** (done) — reactive WBS/schedule + supervision cost (`ifc-documentation.jsx`).
- **Phase C** (implemented) — real IFC parse via `ifcopenshell 0.8.5` (`scripts/ifc_extract.py`), invoked by `POST /ifc-projects/{id}/reprocess` to extract spatial bounds, element counts, and properties.
- **Drafting/annotations** (in progress) — real viewport scale, string dimensions,
  notes/leaders, scale bar (SketchUp Layout / Revit-style), in `ifc-layout.jsx`.

---

## License

Part of the ARL-89 project; internal use. Files retain the origin headers:
`HP-23 ARL-89 IFC Visor` / `ARL-89 Portal`.