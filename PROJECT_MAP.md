# PROJECT_MAP.md

Internal VELORIQ production factory — configurable client demos and future client products. Not the public marketing website.

## TECH_STACK
- HTML
- CSS
- Vanilla JavaScript
- client.config.js
- No backend in this phase
- No external framework
- **Phase 0 (contract)** — what must stay stable: **config shape**, **validation**, **disabled-module hiding**, and **WhatsApp CTA** behavior (`config.whatsapp` + `copy.demoMessage`). Phase 0 is **not** a ban on evolving the repo tree; it is the **behavioral** baseline that the engine must honor.
- **Step 3 + Phase 1 prep (scaffolding)** — **intentional** layout: **`engine/`** (shared CSS/JS), **`clients/<clientId>/`** per-client bundles, **`engine/client-loader.js`** for `?client=` switching. This does **not** break the Phase 0 charter: same **one shared engine** (`engine/engine.js`); no per-client engine forks.
- **`presets/`** — folder scaffold only; **preset merge into the loaded config is not implemented yet** (unchanged from earlier docs).

## SYSTEM_FLOW
1. Load index.html (engine shell)
2. Run `engine/client-loader.js`: load the active client script, then `engine/engine.js`
3. Active config sets `window.CLIENT_CONFIG` (see **Step 3 — client switching** below)
4. Validate config (required fields, types, module keys)
5. Apply brand, theme, and copy from config
6. Show enabled modules / hide disabled modules
7. Route demo request to WhatsApp using config number and message

## ARCHITECTURE
- `index.html` — primary engine UI shell and module placeholders (`data-module`); **do not delete**
- `engine/index.html` — alternate entry when the document root is the `engine/` folder (same shell, relative assets)
- `engine/client-loader.js` — resolves which client config file to load, then chains `engine/engine.js`
- `client.config.js` (repo root) — **default** active client when no `?client=` query is present (stable localhost)
- `clients/<clientId>/client.config.js` — optional factory layout; loaded when `?client=<clientId>` is used
- Module visibility — `CLIENT_CONFIG.modules` + `data-module` attributes
- Module card body copy — generic product descriptions in HTML (not client-branded)
- Client-branded copy — `CLIENT_CONFIG.copy` only
- Logging — asynchronous via `setTimeout` (`[VELORIQ:level]` prefix)

## CONFIG CONTRACT (Phase 0)

### Required top-level fields

| Field | Type | Description |
|-------|------|-------------|
| `clientId` | string | Unique slug for this client build (e.g. `acme-bistro`) |
| `brandName` | string | Display name in header, title, footer |
| `industry` | string | Vertical preset key (e.g. `restaurant`, `beauty`, `wellness`, `template`) |
| `colors` | object | Theme tokens |
| `colors.background` | string | CSS color (hex recommended) |
| `colors.accent` | string | CSS color; maps to `--gold` |
| `whatsapp` | string | Digits only, country code included (no `+`) |
| `modules` | object | Module id → boolean enabled flag |
| `copy` | object | All client-facing strings (see below) |

### Optional top-level fields

| Field | Type | Description |
|-------|------|-------------|
| `businessType` | string | Reserved for presets / metadata (not applied by engine in Phase 0) |

### Required `copy` fields

| Field | Type | Description |
|-------|------|-------------|
| `engineSuffix` | string | Browser title suffix after brand (e.g. `VELORIQ Engine`) |
| `badge` | string | Hero badge text |
| `heroTitle` | string | Hero headline (before accent span) |
| `heroTitleAccent` | string | Hero headline accent (gold span) |
| `heroText` | string | Hero paragraph |
| `ctaPrimary` | string | Primary hero button label |
| `ctaSecondary` | string | Secondary hero button label |
| `footerTagline` | string | Text after brand name in footer |
| `demoMessage` | string | Prefilled WhatsApp message (plain text) |
| `mockPreview` | array | `{ title, description }[]` for hero mock cards (length 3) |
| `solutions` | object | `{ label, title, description }` |
| `modulesSection` | object | `{ label, title, description }` |
| `industries` | object | `{ label, title, description }` |
| `contact` | object | `{ label, title, description, cta }` |

### Module ids (must match `data-module` in HTML)

`ordering`, `qrMenu`, `dashboard`, `loyalty`, `whatsapp`, `kitchen`

Validation warns (does not block) when:
- A config module key has no matching `[data-module]` element
- A `[data-module]` element has no key in `config.modules`

### Validation behavior

- Missing or invalid config → `[VELORIQ:error]` logs, **no** branding/copy applied
- Footer year still set (non-config)
- Valid config → full apply + `[VELORIQ:info]` success log

## STEP 3 — CLIENT SWITCHING (CURRENT)

Prepares multi-client demos **without** changing Phase 0 validation or engine behavior.

### Step 3 — client-loader hardening (`engine/client-loader.js`)

- **Purpose:** safe resolution of `?client=` only — **no** preset merge, **no** engine behavior change, **no** visual template change.
- **`?client` absent or empty (after trim)** → load **root** `client.config.js` (same default as pre-switching).
- **Valid slug** → `clients/<slug>/client.config.js` relative to the repo root (plus `../` when the document is under `/engine/` — see table in this section).
- **Invalid slug** → **never** requests a `clients/...` path; loads **root** `client.config.js` and logs **`[VELORIQ:warn]`** with a short `preview` and machine `reason` (`slug_too_long`, `control_char`, `whitespace`, `invalid_charset`, `invalid_slug_shape`, `script_like_slug`).
- **Strict slug rules:** max length **64**; **ASCII** `a–z`, `0–9`, **hyphen** only; **no spaces** (including internal); **no leading/trailing hyphen**; **no consecutive-hyphen segments** (shape is `segment(-segment)*` where each segment is non-empty alnum); rejects **control characters** (`U+0000`–`U+001F`, `U+007F`); rejects **URL-encoded or path tokens** via charset (e.g. **`%`**, **`/`**, **`\`**, **`.`**, **`..`**); blocks whole-slug **`javascript`**, **`vbscript`**, **`data`** (case-insensitive) as **script-like** reserved labels.
- **Valid slug but file missing / error** → unchanged: one attempt on `clients/<slug>/client.config.js`, then **`[VELORIQ:error]`** and **fallback** to root `client.config.js`.

### Resolution rules

| Entry URL | Config script loaded |
|-----------|----------------------|
| `/index.html` (no query) | `./client.config.js` |
| `/index.html?client=acme-bistro` | `./clients/acme-bistro/client.config.js` |
| `/engine/index.html` (no query) | `../client.config.js` |
| `/engine/index.html?client=acme-bistro` | `../clients/acme-bistro/client.config.js` |

- **Loader does not import or reference `presets/`** (preset merge remains a later build / Phase 1 task).
- **Single engine:** `engine/engine.js` is unchanged; it always consumes `window.CLIENT_CONFIG` after the loader finishes.

### Source of truth (drift control)

- **Default development:** edit root `client.config.js`. Keeps current bookmarks and localhost flows identical to pre–Step 3.
- **Factory paths:** duplicate or migrate configs under `clients/<clientId>/` when previewing via `?client=`. Avoid editing only one copy long-term — align root default with the template client (`veloriq-template`) when they should match.

Presets (`presets/`) are **not** merged by the loader yet; preset merge remains a later Step / Phase 1 build task.

## VERIFIABLE GOALS
- Brand name changes from config
- Colors change from config
- Client copy changes from config (hero, sections, footer, WhatsApp message)
- Disabled modules disappear
- WhatsApp CTA opens correct number with config message
- No client-specific hardcoding in module product cards
- Invalid config fails safely without partial DOM updates

## PHASE 1 (NEXT — STRUCTURE ONLY)

Goal: multi-client factory layout without changing the engine stack.

- `engine/` — shared shell, CSS, JS (extracted from current root files); **`client-loader.js` implements query-param client selection (Step 3)**
- `presets/` — industry defaults merged into client config (loader merge **not** implemented yet)
- `clients/<clientId>/` — one `client.config.js` (+ optional assets) per client; selectable via `?client=<clientId>`
- Presets at launch: `restaurant`, `beauty`, `wellness`, `template`

**Exit criteria:** three vertical demos + one custom client, all from one core engine.

**Done for Step 3:** query-param loading via `engine/client-loader.js`; root default unchanged.

---

## STRATEGIC VISION (BEYOND DEMO SHELL)

VELORIQ is an **internal production factory**: one core engine, one config per client, modules toggled on/off, demos that graduate into client products.

Long-term layers:

| Layer | Role |
|-------|------|
| **Engine** | Shell, validation, theme, module loader, routing (future) |
| **Presets** | Vertical defaults: modules, copy, `demoData`, integrations |
| **Client config** | Brand, overrides, enabled modules, live vs demo mode |
| **Product modules** | Ordering, CRM, dashboard, ops tools (customer-facing) |
| **Factory systems** | Internal tools that run the business (not client-facing demos) |

Factory systems and client products share the same config/module mindset but serve different operators: **end clients** vs **VELORIQ operations**.

---

## INDUSTRY PRESETS — CURRENT & PLANNED

### Phase 1 presets (baseline verticals)

| Preset key | Target businesses | Default module emphasis |
|------------|-------------------|-------------------------|
| `restaurant` | Restaurants, cafés, dark kitchens | ordering, qrMenu, kitchen, dashboard, loyalty |
| `beauty` | Salons, studios | loyalty, whatsapp, dashboard |
| `wellness` | Spas, wellness brands | loyalty, dashboard, booking-style ordering |
| `template` | Internal / generic demo | balanced module set (current default) |

### Strategic preset — Hospitality / World Cup 2030

**Preset key (planned):** `hospitality-wc2030`

High-traffic hospitality and event venues preparing for **FIFA World Cup 2030** (and similar peak-demand periods). Not a separate codebase — a **preset + demoData + copy pack** on the same engine.

| Dimension | Direction |
|-----------|-----------|
| **Positioning** | Stadium districts, fan zones, hotels, chains, pop-ups, high-volume F&B |
| **Default modules** | ordering, qrMenu, kitchen, dashboard, whatsapp, loyalty |
| **Demo narrative** | Peak load, multilingual menus, fast reorder, queue visibility, fan offers |
| **Config extras (future)** | `locale`, `eventMode`, `venueZones`, `matchDayMenus` in preset / `demoData` |
| **Integrations (future)** | WhatsApp for updates, kitchen display, optional POS handoff |

**Phase alignment:** preset definition in Phase 1 folder layout; rich `demoData` and copy in Phase 3; live event ops in Phase 5+.

---

## FUTURE FACTORY SYSTEMS (NOT CLIENT DEMOS)

These are **internal VELORIQ systems** — operated by the team, not shipped as white-label client UIs. They may reuse engine patterns (config, modules, logging) but live outside the public demo shell.

### 1. Client maintenance system

**Purpose:** Operate existing client deployments after handoff — health, content, modules, and support.

| Capability | Description |
|------------|-------------|
| Client registry | All `clientId`s, industry, status, last deploy, contacts |
| Config drift | Compare live config vs canonical repo; flag manual edits |
| Module lifecycle | Enable/disable modules per client with audit trail |
| Content ops | Menu/copy/theme updates without agency rework |
| Health & incidents | Uptime checks, error logs, WhatsApp / ordering smoke tests |
| Renewal & billing hooks | Contract dates, plan tier, module entitlements (future backend) |

**Architecture sketch:** `factory/clients/` admin UI or internal dashboard; reads/writes client configs; optional API in Phase 5. Tied to Phase 1 `clients/<clientId>/` layout.

### 2. Prospecting and lead generation system

**Purpose:** Fill the pipeline — capture leads, qualify verticals, spin up demos, hand off to sales.

| Capability | Description |
|------------|-------------|
| Lead intake | Form, WhatsApp, referral; tag industry and urgency |
| Qualification | Restaurant / beauty / wellness / hospitality-wc2030 scoring |
| Demo factory | One-click generate preview from preset + minimal config |
| Outreach sequences | WhatsApp / email templates (config-driven copy) |
| CRM for VELORIQ | Stages: lead → demo sent → meeting → proposal → client |
| Analytics | Conversion by vertical, preset, and module interest |

**Architecture sketch:** separate internal app or `factory/sales/` module namespace; outputs new `clients/<slug>/config.js` stubs and demo URLs. Integrates with maintenance system once a lead becomes a paying client.

---

## FUTURE MODULE ROADMAP (CLIENT-FACING)

Current HTML module cards map to future routable product modules. **Phase 2** introduces registry + mount point; later phases add depth and backend.

### Phase 2 — Module surfaces (demo mode)

| Module id | Surface | Demo behavior |
|-----------|---------|---------------|
| `ordering` | Menu, cart, checkout stub | `demoData.menu`, WhatsApp fallback |
| `qrMenu` | QR entry + link to ordering | Generated demo URL / QR image |
| `dashboard` | Owner KPI cards | `demoData.orders`, `demoData.stats` |
| `loyalty` | Profiles, points, rewards | `demoData.customers` |
| `whatsapp` | Automation templates preview | Message templates from config |
| `kitchen` | Order queue UI | Mock status stream |

Shell: in-page nav or hash routes; `#modules` remains the module **catalog** section until routes exist.

### Phase 3 — Industry demo packs

- Restaurant, beauty, wellness packs (baseline)
- **Hospitality / World Cup 2030 pack** — peak service, zones, fan promos, kitchen load

### Phase 4 — Build & delivery

- Per-client static `dist/<clientId>/`
- Baked config, assets, preview URLs for sales and maintenance

### Phase 5 — Live mode (`mode: "live"`)

- Replace `demoData` providers with APIs per module
- Factory systems (maintenance, prospecting) gain backend persistence

### Planned module ids (roadmap — not in engine yet)

| Module id | System | Operator |
|-----------|--------|----------|
| `maintenance` | Client maintenance (internal) | VELORIQ ops |
| `prospecting` | Lead gen & pipeline (internal) | VELORIQ sales |
| `events` | Match day / venue modes (client) | Hospitality clients |
| `multilingual` | Menu/copy locales (client) | Hospitality, tourism |
| `bookings` | Appointments (client) | Beauty, wellness |

---

## ORPHANS & PENDING
- Real ordering module not yet implemented
- Real dashboard not yet implemented
- Real CRM not yet implemented
- Real QR generation not yet implemented
- Preset merge into loaded client config (`presets/` + loader or build) — Phase 1 / later step
- Client folder layout (`clients/`) — **switchable via `?client=`** (Step 3); content expansion Phase 1
- Hospitality / World Cup 2030 preset — Phase 1 preset file + Phase 3 demo pack
- Client maintenance system — factory system (post Phase 1)
- Prospecting and lead generation system — factory system (post Phase 1)
- Real backend not yet implemented
