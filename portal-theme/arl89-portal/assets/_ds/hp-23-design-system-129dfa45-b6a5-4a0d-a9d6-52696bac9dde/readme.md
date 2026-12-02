# HP-23 Design System

The brand and UI system for **HP-23** — a design–build construction shop that runs its own self-hosted software stack. Every project is delivered *and* managed on infrastructure HP-23 controls: WordPress (site/CV/portal), Redmine (PM/RFIs/Gantt), Kanboard (site board/punch list) and Dolibarr (ERP/CRM/invoices), tied together by a unified **Tools Portal**.

The visual language is **hi-vis industrial**: safety-amber against charcoal ink, warm concrete neutrals, an engineered grotesque + monospace type pairing, tight technical radii, and hard low shadows. It reads like a job-site control surface, not a SaaS marketing page.

> **Origin & sources.** This system was authored to brand the surfaces described in the infrastructure repo
> **`413x-4rtur0/hp23-live-stack`** — https://github.com/413x-4rtur0/hp23-live-stack (private).
> That repo is **infra only** (Docker Compose + shell scripts); it contains **no logos, colors, fonts or UI**.
> The HP-23 brand here was therefore *defined*, not recreated — grounded in the repo's real product surfaces
> (the Tools Portal page in `scripts/update-tools-portal.sh`, the four services, ports, LAN/Tailscale/Cloudflare
> access model). Explore that repo to extend the system with real product detail.

---

## Content fundamentals

How HP-23 writes.

- **Voice:** plain, confident, job-site direct. Short declaratives. *"We build it. We host it. We own the outcome."* No hype, no exclamation marks, no "revolutionary".
- **Person:** **"we"** for HP-23, **"you/your"** for the client. *"Your project data never leaves the tailnet."*
- **Casing:** Sentence case for headings and body. **UPPERCASE only** for mono "engineering labels" — eyebrows, table headers, status badges, metadata (`PUBLISHED VIA CLOUDFLARE TUNNEL`, `RFI-0231`, `ON SITE`). Never uppercase a sentence.
- **Numbers & IDs:** always monospace. RFI ids (`RFI-0231`), ports (`:8050`), hosts (`192.168.10.20`), budgets, percentages, phase numbers (`Phase 02`). Zero-pad short ids (`Phase 02`, not `Phase 2`).
- **Domain vocabulary:** RFI, submittal, punch list, Gantt, handover, tilt-up, MEP, rough-in, tailnet, LAN. Use the real terms; the audience is builders and operators.
- **Tone of status:** factual, never cute. `On schedule`, `Overdue`, `Restarting`, `Tailnet only`. Empty states say what's missing plainly (`Gantt schedule — not in source repo`).
- **Emoji:** **none.** Status is carried by colored dots, badges and icons — never emoji.
- **Punctuation:** middot `·` separates metadata (`Block C · 2024–26`), en-dash `–` for ranges, em-dash `—` for asides.

---

## Visual foundations

**Color.** Brand is **hi-vis amber `--amber-500` #F5A300** on **charcoal ink `--ink-900` #121417**. Neutrals are **warm "concrete" grays** (not blue-grays) — page background is `--concrete-50` #F6F5F2, surfaces are pure white. **Blueprint blue `--blueprint-500` #2D6CDF** is the only accent (links, info, "public" status). Semantics: green `#2F9E5B` success, red `#D63B26` danger, amber doubles as warning. Amber is reserved for *one* primary action / accent per view — it's a safety color, used sparingly for emphasis, never as a fill for large areas except the deliberate CTA block.

**Type.** Three families, all from Google Fonts:
- **Display — Archivo** (700–900): big industrial grotesque headlines, card titles, the `HP-23` lockup. Tight tracking (`-0.02em` to `-0.03em`).
- **UI/Body — IBM Plex Sans** (400–700): all interface text and prose.
- **Data/Labels — IBM Plex Mono** (400–600): uppercase tracked labels, RFI ids, ports, metrics, table headers.
This display-grotesque + mono pairing *is* the brand signature.

**Backgrounds.** Mostly flat: warm-white page, white cards, charcoal headers/sidebars/footers. **No photographic heroes, no soft gradients.** The one recurring texture is the **hi-vis hazard stripe** — `repeating-linear-gradient` of amber on ink at 135°/-45°, used at low opacity (~8–10%) as a decorative accent panel, or full-strength via `.hp-hazard` as a thin warning rule. Project thumbnails use a dark ink gradient + faint hazard overlay + an icon, not photos (placeholders until real imagery is supplied).

**Spacing & layout.** 4px base grid (`--space-*`). Generous outer padding (28–32px), dense data tables. Sidebars 220px, content maxed at ~880–1040px. Fixed elements: sticky charcoal nav with a **3px amber bottom rule** (the brand's signature divider); sidebar active items get a **3px amber left border**.

**Radii.** Tight and technical: `--radius-sm` 4px and `--radius-md` 6px do most of the work; `--radius-lg` 10px for big CTA blocks; pills only for status dots. Nothing is very rounded.

**Borders.** Hairline `1px --border-subtle/-default` on cards and inputs; **2px `--border-strong` ink** for high-emphasis edges. Borders are preferred over shadow for definition.

**Shadows.** Low, hard, engineered — never soft/floaty. `--shadow-xs` (1px hairline) through `--shadow-lg` (12/30px). Cards are *bordered by default*; `elevation="raised"` adds `--shadow-sm`. Focus rings: 3px blueprint glow (`--shadow-focus`), amber variant for amber controls.

**Motion.** Crisp and purposeful — **no bounce**. `--ease-standard cubic-bezier(.2,0,0,1)`, durations 80–280ms. Things *snap* into place like a tool. Hover = darken (amber→`--amber-600`) or lift (raised cards). Press = nudge **down 1px** + deeper press color. Respect `prefers-reduced-motion`.

**Cards.** White surface, 1px subtle border, 6px radius, optional `--shadow-sm`. Variants: `accent` (amber top rule), `interactive` (lifts on hover), `raised`/`bordered`/`flat`. Header row = Archivo title + optional actions; optional footer.

**Transparency/blur.** Used once, deliberately: the sticky site nav is `rgba(18,20,23,0.92)` + `backdrop-filter: blur(8px)`. Otherwise surfaces are opaque.

---

## Iconography

- **System: [Lucide](https://lucide.dev)** — 24px grid, 2px stroke, round caps/joins, no fill. This stroke-only style matches the engineered/technical brand. The repo ships no icons, so Lucide is the chosen standard. *(Substitution flagged: no brand icon set exists in source — Lucide is the recommended default.)*
- **Where they live:** `ui_kits/shared/icons.jsx` exposes a curated Lucide subset on `window.HPIcons` (Hammer, HardHat, Server, Layout, Receipt, Shield, Wifi, Globe, etc.). UI kits import this; for production, install `lucide-react` and use the same names.
- **Status is iconographic, not emoji:** colored dots in `Badge`, stroke icons in tiles, never emoji or unicode pictographs.
- **Logo / wordmark:** the `HP-23` lockup is **typographic** — Archivo 800–900 on an amber chip (`assets/hp23-wordmark.svg`, `hp23-mark.svg`, `hp23-wordmark-inverse.svg`). No pictorial mark. On dark backgrounds use the amber-chip lockup; on light, the inverse.

---

## Index / manifest

**Root**
- `styles.css` — global entry point (consumers link this). `@import`s the token files + Google Fonts.
- `readme.md` — this guide. · `SKILL.md` — Agent-Skills wrapper.

**`tokens/`** — `colors.css` · `typography.css` · `spacing.css` (radii/borders/shadows/z) · `motion.css` · `base.css` (resets + `.hp-label`, `.hp-hazard`).

**`components/`** (namespace `window.HP23DesignSystem_129dfa`)
- `core/` — Button, IconButton, Badge, Tag, Avatar, Card
- `forms/` — Input, Select, Checkbox, Switch
- `data/` — StatBlock, ProgressBar, DataTable
- `navigation/` — Tabs

Each has `.jsx` + `.d.ts` + `.prompt.md`, plus one `@dsCard` card per group.

**`ui_kits/`** — full-screen recreations (each composes the components):
- `tools-portal/` — unified self-hosted access dashboard (the repo's real Tools Portal page)
- `construction-pm/` — Redmine/Kanboard-style PM dashboard: RFIs, site board, schedule
- `website/` — WordPress public site / CV / project portfolio
- `shared/icons.jsx` — Lucide icon set on `window.HPIcons`

**`guidelines/`** — foundation specimen cards (Type, Colors, Spacing, Brand) shown in the Design System tab.

**`assets/`** — `hp23-wordmark.svg`, `hp23-wordmark-inverse.svg`, `hp23-mark.svg`.

> Generated by the compiler — do not edit: `_ds_bundle.js`, `_ds_manifest.json`, `_adherence.oxlintrc.json`.
