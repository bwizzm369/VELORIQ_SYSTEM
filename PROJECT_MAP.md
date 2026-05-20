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
- `clients/<clientId>/client.config.js` — factory bundle config; loaded when `?client=<clientId>` is used (see **PHASE 1 — CLIENT BUNDLE SYSTEM**)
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
| `/` (no query) | `./client.config.js` |
| `/?client=acme-bistro` | `./clients/acme-bistro/client.config.js` |
| `/engine/index.html` (no query) | `../client.config.js` |
| `/engine/index.html?client=acme-bistro` | `../clients/acme-bistro/client.config.js` |

**Preview URLs (static server):** When using `npx serve` or similar hosts that redirect `/index.html` to `/`, use **`/?client=<slug>`** (not `/index.html?client=<slug>`) so the query string reaches `client-loader.js`. Invalid-slug fallback only applies when the query is preserved.

- **Loader does not import or reference `presets/`** (preset merge remains a later build / Phase 1 task).
- **Single engine:** `engine/engine.js` is unchanged; it always consumes `window.CLIENT_CONFIG` after the loader finishes.

### Source of truth (drift control)

See **PHASE 1 — CLIENT BUNDLE SYSTEM** → *Drift risk* for full rules. Short version:

- **Default development:** edit root `client.config.js` (no `?client=`).
- **Factory preview:** edit `clients/<slug>/client.config.js` and open `?client=<slug>`.
- Keep **`clientId` === folder slug** and sync root ↔ bundle when they should represent the same demo.

Presets (`presets/`) are **not** merged by the loader yet; preset merge remains a later Phase 1 implementation task.

## VERIFIABLE GOALS
- Brand name changes from config
- Colors change from config
- Client copy changes from config (hero, sections, footer, WhatsApp message)
- Disabled modules disappear
- WhatsApp CTA opens correct number with config message
- No client-specific hardcoding in module product cards
- Invalid config fails safely without partial DOM updates

## PHASE 1 — CLIENT BUNDLE SYSTEM (CURRENT)

Goal: multi-client factory layout **without** changing the engine stack or runtime behavior yet.

**Status:** Step 3 switching is live (`engine/client-loader.js`, commit `908f427`). This phase defines **folder convention and documentation only** — no loader changes, no preset merge, no new engine features.

**Operator summary:** `clients/README.md` (mirrors the rules below in checklist form).

### Client bundle convention (`clients/<slug>/`)

Each **client bundle** is one folder named after the client slug. The slug **must** match the hardened resolver in Step 3 (see rules below) and **`clientId` inside `client.config.js`**.

| Path | Required | Purpose |
|------|----------|---------|
| `clients/<slug>/client.config.js` | **Yes** | Assigns `window.CLIENT_CONFIG` (Phase 0 contract). Loaded when `?client=<slug>` is valid. |
| `clients/<slug>/assets/` | Optional | Client-only static files (logos, images, favicons). **Not** loaded by the engine in this phase — reserved for future wiring / build. |
| `clients/<slug>/client.theme.css` | Optional | Client-only CSS overrides (scaffold only today — **not** linked by `index.html` yet). |
| `clients/<slug>/README.md` | Optional | Operator notes for that client (contacts, deploy notes). |

**Folder name = URL slug = `clientId` in config.** Example: `clients/acme-bistro/` → `?client=acme-bistro` → `clientId: "acme-bistro"`.

**Reference bundles:**

| Slug | Type | Preview |
|------|------|---------|
| `veloriq-template` | Generic factory template | `?client=veloriq-template` |
| `restaurant-demo` | Vertical — restaurant | `?client=restaurant-demo` |
| `beauty-demo` | Vertical — beauty / aesthetic | `?client=beauty-demo` |
| `wellness-demo` | Vertical — wellness / spa | `?client=wellness-demo` |
| `mr-shawarma` | Real client — restaurant (shawarma) | `?client=mr-shawarma` |

**Demo WhatsApp placeholders:** bundles using `whatsapp: "393000000000"` mark a **demo placeholder** — not a production number. Replace with the client’s real WhatsApp digits before delivery (vertical demos and **`mr-shawarma`** until a live number is set).

### What belongs in a bundle (client-owned)

- Brand identity fields: `brandName`, `colors`, `copy`, `modules`, `whatsapp`, `industry` (metadata until presets merge).
- Client-specific assets under `assets/` (when used).
- Optional client theme overrides in `client.theme.css` (when wired).

### What must never be duplicated (shared engine)

Do **not** copy into `clients/<slug>/`:

| Shared (single source) | Location |
|------------------------|----------|
| Engine shell HTML | `index.html`, `engine/index.html` |
| Validation + apply logic | `engine/engine.js` |
| Shared layout / base styles | `engine/base.css` |
| Client resolution bootstrap | `engine/client-loader.js` |
| Module product card copy | Generic text in HTML shell (not client-branded) |
| Preset defaults | `presets/` (merge not implemented) |

**Rule:** one shared engine; bundles supply **config + optional assets only** — never per-client engine forks.

### How `client.config.js` is treated

| File | Role |
|------|------|
| **`client.config.js` (repo root)** | **Default dev config.** Loaded when there is no `?client=` query. Keeps localhost bookmarks and primary demo stable. |
| **`clients/<slug>/client.config.js`** | **Factory bundle config.** Loaded only via `?client=<slug>`. Same Phase 0 shape as root; must be self-contained (no preset merge at runtime yet). |

Both files use the same contract (`PROJECT_MAP.md` → CONFIG CONTRACT). The engine does not distinguish them after load — only the **loader path** differs.

### Asset isolation rules

See **Asset Isolation Strategy** below for full rules. Short version:

- Client assets live **only** under `clients/<slug>/assets/`.
- Do **not** place client logos/images in `engine/` or repo root (except shared VELORIQ factory assets if added later at root level deliberately).
- Reference assets with **bundle-relative** paths when wired (e.g. `assets/logo.svg`) — never `../engine/` or cross-client paths.
- One bundle must not read or overwrite another bundle’s `assets/` folder.

### Asset Isolation Strategy (documentation only)

**Status:** Strategy defined before any wiring. **No** engine dependency on client assets today; **no** asset auto-loader; **no** preset merge. Runtime unchanged from commit `69259e7`.

#### 1. Where client assets live

All client-owned static files belong under:

```text
clients/<slug>/assets/
```

Optional subfolders (recommended when a bundle grows): `assets/logos/`, `assets/hero/`, `assets/menu/`, `assets/icons/`, `assets/qr/` — still **inside** the same bundle. Do not scatter client files under `engine/`, repo root, or `presets/`.

#### 2. Allowed asset types

| Category | Examples | Notes |
|----------|----------|--------|
| **Logo** | `logo.svg`, `logo-mark.png` | Header / brand mark |
| **Hero** | `hero-banner.webp`, `hero-background.jpg` | Hero or mock preview imagery |
| **Menu / product** | `dish-margherita.webp`, `product-serum.png` | Ordering / catalog demos (future modules) |
| **Icons** | `icon-whatsapp.svg`, `favicon.ico` | UI icons, favicon |
| **QR assets** | `qr-menu-table-01.svg`, `qr-ordering.png` | QR menu / entry points (future `qrMenu` module) |

Prefer web-safe formats: **SVG**, **PNG**, **WebP**, **ICO** for favicons. No executable or script files in `assets/`.

#### 3. File naming convention

- **Pattern:** `lowercase-kebab-case.ext` (e.g. `hero-banner.webp`, `qr-menu-main.png`).
- **Allowed in filename:** lowercase `a–z`, digits `0–9`, hyphens, one extension.
- **Avoid:** spaces, uppercase, underscores (unless legacy — prefer kebab), `%`, unicode homoglyphs, version suffix chaos (`logo-final-v2-really-final.png`).

#### 4. Path convention (when config references assets later)

When asset fields are added to config or HTML wiring exists:

- Paths in **`clients/<slug>/client.config.js`** must be **bundle-relative** — relative to `clients/<slug>/`, not the repo root or `engine/`.
- **Correct (future):** `assets/logo.svg`, `assets/hero/hero-banner.webp`
- **Incorrect:** `clients/acme-bistro/assets/logo.svg`, `/assets/logo.svg`, `../other-client/assets/logo.svg`, `engine/...`

Resolution is **explicit**: a named config field or an intentional engine/build step resolves the path — never implicit glob scanning or “magic” discovery of files in `assets/`.

#### 5. No shared asset mutation

- Each `clients/<slug>/assets/` tree is **owned by that client only**.
- **Never** write, symlink, or copy-over files into another client’s bundle.
- **Never** use one global `assets/` folder for all clients at repo root (except deliberate VELORIQ-internal factory assets documented separately).
- Shared visuals used by **every** client belong in **`engine/`** (or a future shared factory asset path) — not inside one client’s bundle.

#### 6. No engine dependency on client assets (current)

- `engine/engine.js` does **not** read `clients/<slug>/assets/` today.
- `index.html` does **not** link bundle assets.
- Missing or empty `assets/` must **not** break the demo shell.

#### 7. No asset auto-loader (current)

- The loader does **not** scan `assets/` or inject `<img>` / `<link>` tags automatically.
- Adding assets to a folder has **zero** runtime effect until a future explicit wiring step (config field + engine or build hook).

#### 8. Future wiring — explicit only

Acceptable future patterns (not implemented yet):

- Config declares a path: e.g. `assets: { logo: "assets/logo.svg" }` resolved relative to the active bundle.
- Build step copies `clients/<slug>/assets/` into `dist/<slug>/` with fixed URLs.
- Optional `<link>` for `client.theme.css` added deliberately in shell or build — not auto-discovered.

**Forbidden patterns:** glob-all-assets, inferring branding from folder contents, loading assets without a config contract, cross-client fallbacks (“use template logo if missing”).

**Operator summary:** `clients/README.md` → **Asset Isolation Strategy**.

### Drift risk (root vs client config)

| Risk | Mitigation |
|------|------------|
| Root and `clients/veloriq-template/` diverge | Treat **one as canonical** for the template demo; copy/sync intentionally when they should match. |
| Edit root only, forget bundle | `?client=veloriq-template` shows stale branding — preview with query param after bundle edits. |
| Edit bundle only, forget root | Default localhost (no query) shows stale branding — sync root when it mirrors a bundle. |
| `clientId` ≠ folder slug | Confusing logs and future build tooling — keep them identical. |

**Convention:** root `client.config.js` tracks the **active default dev client**; each `clients/<slug>/` is the **canonical factory record** for that client when you ship or preview via `?client=`.

### Naming rules (must match Step 3 slug resolver)

Folder name and `?client=` value:

- Max length **64** characters.
- Characters: lowercase **`a–z`**, **`0–9`**, **hyphen** only.
- Shape: **`segment(-segment)*`** — each segment is non-empty alnum; no leading/trailing hyphen; no `--`.
- Rejected: spaces, `%`, `/`, `\`, `.`, `..`, uppercase, control chars.
- Reserved whole slugs (blocked by loader): **`javascript`**, **`vbscript`**, **`data`**.

Invalid slugs never load a bundle path; loader falls back to root `client.config.js`.

### Presets — out of scope (this phase)

- **`presets/`** files are **not** imported or merged by `engine/client-loader.js`.
- Client bundles must include a **complete** `client.config.js` (copy presets manually until merge exists).
- Preset merge (loader or build step) is a **later** Phase 1 implementation task — not part of this convention doc.

### Phase 1 exit criteria (unchanged)

Three vertical demos + one custom client, all from one core engine — selectable via `?client=` without engine forks.

**Done:** Step 3 query-param loading + slug hardening (`908f427`). **Done:** client bundle convention documented (`69259e7`). **Done:** asset isolation strategy documented (`fddf984`). **Done:** vertical bundles `restaurant-demo`, `beauty-demo`, `wellness-demo`. **Done (this step):** first real client bundle `mr-shawarma`. **Not done:** preset merge, asset/theme **wiring**, build pipeline, asset auto-loader.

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
- Preset merge into loaded client config (`presets/` + loader or build) — Phase 1 **implementation** (convention doc done; merge not wired)
- Client bundle convention (`clients/`) — **documented** (Phase 1); switchable via `?client=` (Step 3)
- Asset isolation strategy (`clients/<slug>/assets/`) — **documented**; no engine dependency, no auto-loader, no wiring yet
- Asset/theme **wiring** and build pipeline — not implemented
- Hospitality / World Cup 2030 preset — Phase 1 preset file + Phase 3 demo pack
- Client maintenance system — factory system (post Phase 1)
- Prospecting and lead generation system — factory system (post Phase 1)
- Real backend not yet implemented
