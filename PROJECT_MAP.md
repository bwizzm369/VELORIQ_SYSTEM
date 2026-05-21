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
- Module card title/body — **generic** in HTML by default; **optional** per-client override via `modulesCopy` (Phase 2 — applied in `engine/engine.js` when present)
- Client-branded copy — `CLIENT_CONFIG.copy` (hero, sections, footer, WhatsApp); module **card** title/body via `modulesCopy` when set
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
| `modulesCopy` | object | **Phase 2 (optional)** — per-module card `title` + `body` overrides; see **Phase 2 — Client-branded module surfaces**. Applied by `engine/engine.js` when present; omitted configs unchanged. |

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
| `clients/<slug>/*.html` (prototype) | Optional | Standalone static prototypes (e.g. `food-creator-demo/weekly-menu.html`) — **not** loaded by engine; sales/demo surfaces only. |

**Folder name = URL slug = `clientId` in config.** Example: `clients/acme-bistro/` → `?client=acme-bistro` → `clientId: "acme-bistro"`.

**Reference bundles:**

| Slug | Type | Preview |
|------|------|---------|
| `veloriq-template` | Generic factory template | `?client=veloriq-template` |
| `restaurant-demo` | Vertical — restaurant | `?client=restaurant-demo` |
| `beauty-demo` | Vertical — beauty / aesthetic | `?client=beauty-demo` |
| `wellness-demo` | Vertical — wellness / spa | `?client=wellness-demo` |
| `food-creator-demo` | Vertical — creator-led food planning (`food_creator`); **first `modulesCopy` bundle** | `?client=food-creator-demo` |
| `mr-shawarma` | Real client — restaurant (shawarma) | `?client=mr-shawarma` |

**Demo segment note:** `food-creator-demo` is an **additional** vertical story (Sakina Kitchen — weekly reservations, limited portions, pickup-first). It does **not** replace `veloriq-template`, restaurant/beauty/wellness demos, or real client bundles.

**Prototype surface (not engine):** `clients/food-creator-demo/weekly-menu.html` — follower-facing Weekly Menu; today a **browser-only demo** (inline JS, no persistence). **V1 reservation plan (Supabase, no n8n)** is specified below — **not implemented until approved.**

**Planned V1 surfaces (food-creator-demo only, still outside engine):**

| File | Role |
|------|------|
| `weekly-menu.html` | Follower reserve flow (reads menu + writes reservations) |
| `creator-dashboard.html` | Creator ops view (lists, totals, pickup/delivery) |
| `supabase/schema.sql` | Tables, RLS, RPC (applied in Supabase SQL editor) |
| `supabase/seed.sql` | Sakina Kitchen demo menu cycle (optional) |
| `js/supabase-config.example.js` | Placeholder for URL + anon key (real file gitignored) |
| `js/paypal-config.example.js` | PayPal **client ID** only (sandbox/live; real file gitignored) |
| `supabase/functions/paypal-create-order/` | Edge Function — create PayPal order (uses **secret** server-side) |
| `supabase/functions/paypal-capture-order/` | Edge Function — capture after approval; mark reservation `paid` |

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

**Done:** Step 3 query-param loading + slug hardening (`908f427`). **Done:** client bundle convention documented (`69259e7`). **Done:** asset isolation strategy documented (`fddf984`). **Done:** vertical bundles `restaurant-demo`, `beauty-demo`, `wellness-demo`. **Done:** first real client bundle `mr-shawarma`. **Done:** creator-food segment `food-creator-demo` (`food_creator`). **Not done:** preset merge, asset/theme **wiring**, build pipeline, asset auto-loader.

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
| `food_creator` | Food influencers, cooking creators, weekly homemade menus | ordering (reservations), qrMenu (weekly calendar), kitchen (production counts), whatsapp, loyalty, dashboard — **demo:** `food-creator-demo` |

**Creator-food vertical (new segment, not a replacement):** Targets audience-driven weekly planning — dish requests, published weekly menu, limited portions, reservation before production, pickup-first, optional local delivery windows. **Not** restaurant POS, **not** instant marketplace delivery. Preset file under `presets/` is **planned**; bundle `food-creator-demo` is self-contained until preset merge exists.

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

**Architecture sketch:** separate internal app or `factory/sales/` module namespace; outputs new `clients/<slug>/` bundles and `/?client=<slug>` preview URLs. Integrates with maintenance system once a lead becomes a paying client.

**Specification (current):** **Prospecting Factory — specification** below — manual Maps intake, slug/vertical/module/WhatsApp/copy rules, human review checklist, output tree. **No** generator or API yet.

### Prospecting Factory — specification (documentation only)

**Status:** Spec defined at stable commit **`1d012d3`**. **No** generator script, **no** Google Maps API, **no** scraping, **no** runtime or config file changes in this step. Operator checklist: **`clients/README.md`** → **Prospecting Factory**.

**Mission:** From prospect / business intelligence, a human (or future tool) produces a **personalized client bundle** under `clients/<slug>/` that loads at **`/?client=<slug>`** without forking the engine.

#### 1. Input data needed from a prospect

Collect before drafting a bundle. Mark **required** vs **recommended**; nothing below implies an API — all fields are **manual** today.

| Field | Required | Source (typical) | Maps to config / bundle |
|-------|----------|------------------|-------------------------|
| **Legal / display business name** | **Yes** | Google Maps, signage, website | `brandName`; slug seed |
| **Google Maps primary category** | **Yes** | Maps listing (e.g. *Restaurant*, *Beauty salon*, *Spa*) | Vertical selection (§4); `businessType` hint |
| **Street address (full)** | **Yes** | Maps / website | `clients/<slug>/README.md` (operator); future locale copy |
| **City / region / country** | **Yes** | Maps | README; slug disambiguation if duplicate names |
| **Phone (E.164 or local)** | **Yes** | Maps, website | WhatsApp candidate (§6); README |
| **Website URL** | Recommended | Maps, Instagram bio | README; copy tone / positioning |
| **Instagram handle or URL** | Recommended | Bio, Maps link | README; social proof in outreach (not in Phase 0 config) |
| **Opening hours (structured or text)** | Recommended | Maps | README; optional hero/contact copy hints |
| **Reviews summary** | Recommended | Maps (rating + count + 2–3 themes) | `copy` tone, `mockPreview` angles, README |
| **Photos notes** | Optional | Maps gallery, site, walk-in | README → future `assets/` filenames; **no** auto-download |
| **Vertical (operator choice)** | **Yes** | Category + judgment | `industry`: `restaurant` \| `beauty` \| `wellness` \| `template` |
| **WhatsApp number for demo** | **Yes** before client send | Client confirms or use placeholder | `whatsapp`, `copy.demoMessage` |
| **Brand colors (if known)** | Optional | Logo, site, photos | `colors.background`, `colors.accent` |
| **Module intent** | **Yes** | Vertical defaults + call notes | `modules` object |
| **Competitor / current tools note** | Optional | Call | `copy.solutions` / contact narrative |
| **Operator / sales owner** | Recommended | Internal | `clients/<slug>/README.md` |
| **Prospect stage** | Recommended | CRM | README only (lead → demo sent → …) |

**Minimum viable prospect record:** business name + Maps category + address + phone + chosen vertical + WhatsApp decision (real or placeholder).

#### 2. Manual copy-paste format for Google Maps info

Use a **single plain-text block** per prospect (paste into notes, CRM, or `clients/<slug>/README.md` under *Maps intake*). No scraping; operator copies from the browser.

```text
=== VELORIQ MAPS INTAKE ===
Captured: YYYY-MM-DD
Operator: <name>

BUSINESS_NAME: <exact listing title>
MAPS_CATEGORY: <primary category line>
ADDRESS: <full single line>
PHONE: <as shown on Maps>
WEBSITE: <url or NONE>
INSTAGRAM: <url or @handle or NONE>
HOURS:
  Mon: ...
  Tue: ...
  (or paste Maps hours block verbatim)

RATING: <e.g. 4.6>
REVIEW_COUNT: <e.g. 128>
REVIEWS_SUMMARY:
  - Theme 1 (e.g. fast service)
  - Theme 2 (e.g. friendly staff)
  - Theme 3 (optional)

PHOTOS_NOTES:
  - Exterior: ...
  - Interior: ...
  - Food/product: ...
  - Logo visible: Y/N

MAPS_URL: <optional share link>
NOTES: <free text — language, chains, delivery apps, etc.>
=== END ===
```

**Rules:** preserve listing **title** as `BUSINESS_NAME` (do not “clean” unless generating slug); one line per labeled field; `HOURS` may be multiline; `REVIEWS_SUMMARY` is **human synthesis**, not pasted review text (copyright + noise). If website and Instagram conflict, note both in `NOTES`.

#### 3. Slug generation rules

Slug = folder name = `?client=` value = `clientId` in config. Must satisfy **Step 3 — client-loader** rules (max **64** chars, ASCII `a–z` `0–9` hyphen, shape `segment(-segment)*`, no reserved `javascript` / `vbscript` / `data`).

| Step | Rule |
|------|------|
| 1. Normalize name | Lowercase; strip legal suffixes optional (`srl`, `ltd`, `gmbh`); replace `&` → `and`; remove punctuation except spaces/hyphens |
| 2. Transliterate | Prefer ASCII: replace accented letters (`é`→`e`, `ñ`→`n`); drop remaining non-Latin or use city suffix |
| 3. Tokenize | Split on spaces; drop stopwords optional (`the`, `il`, `la`, `di`, `de`) unless needed for uniqueness |
| 4. Join | Join tokens with **single hyphens**; collapse repeated hyphens |
| 5. Disambiguate | If slug exists: append `-<city>` or `-<2>` (e.g. `bella-pizza-roma`, `bella-pizza-2`) |
| 6. Validate | Reject if fails loader charset/shape; never use uppercase, dots, or `%` |
| 7. Lock | Set `clientId` in generated config **identical** to slug |

**Examples:** `Mr Shawarma` → `mr-shawarma`; `Lumière Aesthetic` → `lumiere-aesthetic`; `Caffè del Centro, Milano` → `caffe-del-centro-milano`.

**Reference bundles (do not reuse slugs for new prospects):** `veloriq-template`, `restaurant-demo`, `beauty-demo`, `wellness-demo`, `food-creator-demo`, `mr-shawarma`.

#### 4. Vertical selection rules

`industry` in config must be one of: **`restaurant`**, **`beauty`**, **`wellness`**, **`template`**. Presets are **not** merged at runtime — vertical picks **starting defaults** for modules, copy tone, and colors (operator copies from reference bundles).

| Maps category signals (examples) | `industry` | Reference bundle |
|----------------------------------|------------|------------------|
| Restaurant, café, bar, pizzeria, fast food, kebab, bakery (food service) | `restaurant` | `restaurant-demo` |
| Hair salon, barber, nail, aesthetic, beauty, makeup studio | `beauty` | `beauty-demo` |
| Spa, massage, wellness center, yoga studio (appointment-led) | `wellness` | `wellness-demo` |
| Mixed, unclear, B2B, or internal test | `template` | `veloriq-template` |

**Decision flow:**

1. If primary category is clearly **food service** → `restaurant`.
2. If **appointment / treatment / salon** without full kitchen service → `beauty` or `wellness`:
   - **Beauty:** cosmetic, hair, nails, aesthetic medicine light.
   - **Wellness:** spa, massage, holistic, retreat (booking-style ordering acceptable).
3. If **both** food and spa (hotel restaurant) → pick **dominant revenue** for demo; note other in README.
4. If category is **unknown** or non-target → `template` or **do not prospect** (out of scope for vertical packs).

`businessType` string: free-text echo of Maps category + nuance (e.g. `shawarma, fast casual`); not consumed by engine in Phase 0.

#### 5. Module selection rules

Module ids (fixed): `ordering`, `qrMenu`, `dashboard`, `loyalty`, `whatsapp`, `kitchen`. Disabled modules are **hidden** in the shell.

**Baseline by vertical** (match reference demos unless prospect needs slimmer story):

| Module | `restaurant` | `beauty` | `wellness` | `template` |
|--------|:------------:|:--------:|:----------:|:------------:|
| `ordering` | on | **off** | on | on |
| `qrMenu` | on | **off** | **off** | on |
| `dashboard` | on | on | on | on |
| `loyalty` | on | on | on | on |
| `whatsapp` | on | on | on | on |
| `kitchen` | on | **off** | **off** | on |

**Overrides (operator judgment):**

| Signal | Adjustment |
|--------|------------|
| No dine-in / delivery only | Keep `ordering`; emphasize in copy; `qrMenu` optional off if no tables |
| Dark kitchen / ghost kitchen | `qrMenu` **off**; `kitchen` **on** |
| Salon / studio (appointments only) | `ordering` **off**; `qrMenu` **off**; `kitchen` **off** |
| No WhatsApp channel yet | Keep `whatsapp` module **on** for demo story; use **placeholder** number (§6) until client provides |
| “Simple demo” ask | Turn off `kitchen` and/or `loyalty` before `dashboard` or `whatsapp` |
| Peak F&B (future hospitality) | Document in README; wait for `hospitality-wc2030` preset — do not invent module ids |

Every bundle must include **all six keys** in `modules` (boolean each). Do not omit keys — validation warns on mismatch with HTML `data-module` list.

#### 6. WhatsApp handling rules

| Rule | Detail |
|------|--------|
| **Config field** | `whatsapp`: string, **digits only**, country code included, **no** `+` or spaces |
| **Normalization** | Strip `+`, spaces, dashes, parentheses; if local number, prefix country code from address country (operator verifies) |
| **Placeholder** | `393000000000` — **demo only**; label in bundle `README.md` and do not present as client’s real line in outreach |
| **Production** | Replace with client-confirmed mobile **before** external demo link; smoke-test CTA opens correct chat |
| **`copy.demoMessage`** | Plain text; include **brand name**; one clear intent (book demo / see ordering / see menu); match vertical tone; ≤ ~300 chars recommended |
| **CTA behavior** | Engine uses `config.whatsapp` + `copy.demoMessage` (Phase 0); no separate WhatsApp module config |
| **Missing number** | Use placeholder; flag **BLOCKER** on human review checklist until real number or explicit “demo-only” approval |
| **Invalid digits** | Do not ship bundle — validation may not catch wrong country length; human must dial-test |

**Message templates (starting points — customize per brand):**

- Restaurant: `Hello, I'd like to see the <Brand> ordering and kitchen demo.`
- Beauty: `Hello, I'd like to see the <Brand> client experience demo.`
- Wellness: `Hello, I'd like to see the <Brand> booking and loyalty demo.`

#### 7. Copywriting generation rules

**Goal:** Fill required `copy` object (Phase 0 contract) from prospect inputs + vertical baseline. **Human writes or edits** all strings today; future generator follows these rules.

| Config path | Generation rule |
|-------------|-----------------|
| `brandName` | Exact trade name unless legally required otherwise |
| `copy.engineSuffix` | Short product line + vertical word (`Digital Menu & Orders`, `Beauty Demo`) |
| `copy.badge` | 3–6 words; vertical value prop, not generic “VELORIQ” |
| `copy.heroTitle` / `heroTitleAccent` | Split headline: concrete outcome + accent (speed, control, care); use reviews themes if authentic |
| `copy.heroText` | 2–3 sentences: what they do + what the **system** enables; mention city/venue type if helpful; no false claims (Michelin, #1) |
| `copy.ctaPrimary` / `ctaSecondary` | Primary = demo/book; secondary = explore modules — match vertical demos |
| `copy.footerTagline` | ≤ 8 words; brand + positioning |
| `copy.demoMessage` | See §6 |
| `copy.mockPreview` | **Exactly 3** `{ title, description }`; titles map to **enabled** modules (QR, kitchen, ordering, loyalty, etc.) |
| `copy.solutions` | `{ label, title, description }` — problem/solution for their vertical |
| `copy.modulesSection` | Reference enabled modules honestly (“X and Y are active”) |
| `copy.industries` | Vertical positioning; use Maps category language |
| `copy.contact` | `{ label, title, description, cta }` — private demo invite; `cta` is button label |

**Tone:** restaurant = throughput & kitchen; beauty = experience & retention; wellness = calm & appointments; template = neutral factory.

**Forbidden:** lorem ipsum; wrong vertical jargon (kitchen copy on beauty salon); competitor trademarks; pasted Google review quotes (paraphrase themes only).

**Colors:** if no brand assets, start from reference vertical demo hex values; adjust accent toward warmth (food), rose/mauve (beauty), sage/teal (wellness).

#### 8. Human review checklist

Complete **before** sharing `/?client=<slug>` externally.

| # | Check | Pass |
|---|--------|:----:|
| 1 | Slug valid and folder name === `clientId` === `?client=` | ☐ |
| 2 | Slug not colliding with existing bundle | ☐ |
| 3 | `industry` matches vertical decision (§4) | ☐ |
| 4 | All six `modules` keys present; disabled modules intentional | ☐ |
| 5 | `mockPreview` length === 3 and aligns with enabled modules | ☐ |
| 6 | All required `copy` fields present (PROJECT_MAP → CONFIG CONTRACT) | ☐ |
| 7 | `brandName` matches prospect display name | ☐ |
| 8 | `whatsapp` normalized; placeholder documented or real number verified | ☐ |
| 9 | `demoMessage` opens correct prefilled text (manual click test) | ☐ |
| 10 | Colors readable (contrast sanity check in browser) | ☐ |
| 11 | Preview URL uses `/?client=<slug>` (not `/index.html?client=` on redirecting hosts) | ☐ |
| 12 | No engine / `index.html` / root `client.config.js` edits for this prospect | ☐ |
| 13 | `README.md` lists Maps intake, operator, date, placeholder flags | ☐ |
| 14 | Legal/compliance: no scraped review text; claims are fair | ☐ |
| 15 | Drift: root default config untouched unless intentionally synced | ☐ |

#### 9. Output folder structure

Each successful prospecting run **targets** this tree (created manually or by future generator):

```text
clients/<slug>/
  client.config.js    # window.CLIENT_CONFIG — full Phase 0 contract
  README.md           # Maps intake, operator notes, preview URL, WhatsApp status
  assets/
    .gitkeep          # optional until real assets; preserves empty assets dir in git
```

**Preview:** `http://localhost:<port>/?client=<slug>` (static server; query on `/`).

**Not in scope for this spec step:** `client.theme.css` (optional later), preset files, `dist/` build output.

**README.md minimum sections:** Prospect summary · Maps intake block · Vertical + module rationale · WhatsApp status · Preview URL · Review checklist sign-off · Asset TODO list.

#### 10. What is NOT automated yet

| Area | Status |
|------|--------|
| Google Maps API / Places | **Not used** — manual copy-paste only |
| Web scraping (Maps, Instagram, sites) | **Forbidden** in this phase |
| Bundle generator CLI / UI | **Not built** — human authors `client.config.js` |
| Preset merge from `presets/` | **Not implemented** — copy from `*-demo` bundles manually |
| Asset download / resize / placement | **Not automated** — `assets/` + `.gitkeep` only |
| `client.theme.css` / asset wiring in engine | **Not wired** |
| Root `client.config.js` auto-sync | **Manual** |
| CRM / pipeline / outreach sequences | **Documentation only** (see FUTURE FACTORY SYSTEMS) |
| AI copywriting | **Optional future** — must pass §8 checklist |
| Slug collision detection | **Manual** grep / folder list |
| Build `dist/<slug>/` | Phase 4 |
| Validation CLI for prospect bundles | **Future** — browser console `[VELORIQ:*]` logs today |

**Stable commit reference:** `1d012d3` — this spec does not change runtime behavior.

---

## FUTURE MODULE ROADMAP (CLIENT-FACING)

Current HTML module cards map to future routable product modules. **Phase 2** introduces registry + mount point; later phases add depth and backend.

### Phase 2 — Module surfaces (demo mode)

**Step 1 (done):** **Client-branded module surfaces** — spec at **`5c07621`**. **Step 2 (done):** runtime apply in **`engine/engine.js`** (`2f37c29`). **Step 3 (done):** **`food-creator-demo`** is the **first migrated bundle** with `modulesCopy`; other bundles unchanged. Operator summary: **`clients/README.md`** → **Phase 2 — modulesCopy**.

**Problem:** Module cards in `index.html` use fixed generic labels (e.g. *Online Ordering*, *QR Menu*, *Kitchen*). Vertical bundles (`food-creator-demo`, etc.) tell a different story in `copy` and README, but the **catalog cards** still read like a restaurant stack — hiding creator weekly-reservation positioning.

**Phase 2 scope (planned implementation):** Same shell and `data-module` ids; engine applies optional **`modulesCopy`** onto each visible module card. Deeper routable surfaces (`demoData`, hash routes) remain later within Phase 2+.

| Module id | Surface | Demo behavior |
|-----------|---------|---------------|
| `ordering` | Menu, cart, checkout stub | `demoData.menu`, WhatsApp fallback |
| `qrMenu` | QR entry + link to ordering | Generated demo URL / QR image |
| `dashboard` | Owner KPI cards | `demoData.orders`, `demoData.stats` |
| `loyalty` | Profiles, points, rewards | `demoData.customers` |
| `whatsapp` | Automation templates preview | Message templates from config |
| `kitchen` | Order queue UI | Mock status stream |

Shell: in-page nav or hash routes; `#modules` remains the module **catalog** section until routes exist.

#### Phase 2 — Client-branded module surfaces (specification)

##### 1. Why this is needed

| Issue | Detail |
|-------|--------|
| **Generic shell copy** | HTML module cards describe product capabilities in neutral/restaurant language. |
| **Vertical mismatch** | `food-creator-demo` (Sakina Kitchen) frames ordering as *weekly reservations*, qrMenu as *weekly menu calendar*, kitchen as *production planning* — generic *Online Ordering* / *QR Menu* undermines the demo. |
| **Split story today** | Hero and section copy come from `CLIENT_CONFIG.copy`; module **cards** do not — operators must explain the gap in README. |
| **Factory goal** | One engine, many verticals; card text must be **configurable per client** without forking HTML or duplicating `engine/`. |

##### 2. Future config shape

**Top-level optional field:** `modulesCopy` on `window.CLIENT_CONFIG`.

**Shape:** object keyed by **module id** (same keys as `modules`). Each value:

| Field | Type | Required when entry present | Description |
|-------|------|----------------------------|-------------|
| `title` | string | **Yes** (per key) | Card headline (replaces HTML default for that module). |
| `body` | string | **Yes** (per key) | Card description paragraph. |

**Module ids (fixed):** `ordering`, `qrMenu`, `dashboard`, `loyalty`, `whatsapp`, `kitchen`.

**Example (canonical reference for `food-creator-demo` when implemented):**

```js
modulesCopy: {
  ordering: {
    title: "Weekly Reservations",
    body: "Let your audience reserve selected dishes before production starts."
  },
  qrMenu: {
    title: "Weekly Menu Calendar",
    body: "Show Monday-to-Friday dishes in one clear creator menu."
  },
  kitchen: {
    title: "Production Planning",
    body: "Know how many portions to prepare each day."
  },
  whatsapp: {
    title: "Reservation Confirmation",
    body: "Confirm orders and remind customers before pickup."
  },
  loyalty: {
    title: "Audience Comeback",
    body: "Bring followers back for next week’s menu."
  },
  dashboard: {
    title: "Creator Dashboard",
    body: "Track reservations, sold-out days, pickup and delivery windows."
  }
}
```

**Rules:**

- `modulesCopy` is **optional** on the whole config.
- Keys must be **known module ids**; unknown keys → future **`[VELORIQ:warn]`** (non-blocking).
- **`copy.modulesSection`** stays separate (section label/title/description above the card grid).
- **No preset merge** — bundle or root config supplies `modulesCopy` explicitly when used.
- **No asset wiring** — text only.

**DOM contract (implemented):** Each `[data-module="<id>"]` `.card` uses existing **`h3`** (title) and first **`p`** (body). `applyModulesCopy` runs after module visibility; no `index.html` change required.

##### 3. Fallback behavior

| Condition | Card title + body source |
|-----------|--------------------------|
| No `modulesCopy` on config | **HTML shell** generic copy (current behavior for all existing clients) |
| `modulesCopy` present but **no entry** for module id | **HTML shell** generic copy for that card |
| Entry present but **`title` or `body` missing** | **HTML shell** for the missing field only; apply the field that is present (`engine/engine.js`) |
| Module **disabled** (`modules[id] === false`) | Card hidden; `modulesCopy` for that id **ignored** |
| Invalid / empty strings | Treat as missing → **HTML shell** fallback |

**Compatibility guarantee:** Omitting `modulesCopy` must **not** change validation outcome, module visibility, or WhatsApp behavior (Phase 0 charter unchanged).

##### 4. Food creator example (`food-creator-demo`)

**First migrated bundle** — `clients/food-creator-demo/client.config.js` includes live `modulesCopy`. Maps generic shell language → creator-led framing (see §2 example block; qrMenu body may differ slightly in bundle).

| Generic shell (HTML default) | `modulesCopy` (live on `?client=food-creator-demo`) |
|-----------------------|-------------------------|
| Online Ordering | Weekly Reservations |
| QR Menu | Weekly Menu Calendar |
| Kitchen | Production Planning |
| WhatsApp module card | Reservation Confirmation |
| Loyalty | Audience Comeback |
| Dashboard | Creator Dashboard |

Preview: `/?client=food-creator-demo` — module cards show branded titles/bodies from config.

##### 5. Migration rules

| Rule | Detail |
|------|--------|
| **Existing bundles** | `restaurant-demo`, `beauty-demo`, `wellness-demo`, `mr-shawarma`, `veloriq-template`, root config — **no required change**; they keep HTML generic cards until an operator adds `modulesCopy`. |
| **Opt-in only** | Add `modulesCopy` per client when branded cards are worth the maintenance. |
| **Full grid optional** | May supply all six keys or only mismatched modules; partial objects per key follow §3 field-level fallback. |
| **Do not edit HTML per client** | Never duplicate `index.html` per vertical; overrides live in config only. |
| **Config edit timing** | Bundle `client.config.js` updates happen in a **later commit** after engine support — not in this spec step. |
| **Presets** | Future `presets/food_creator` may **suggest** default `modulesCopy`; still **no runtime preset merge** until loader/build implements it. |
| **Prospecting Factory** | Generator may emit `modulesCopy` from vertical templates when built — optional field. |

##### 6. Implementation status

| Item | Status |
|------|--------|
| `engine/engine.js` reads `modulesCopy` | **Yes** — `applyModulesCopy()` after visibility; warn-only unknown keys / bad entries |
| `index.html` selector / hook changes | **No** — uses `h3` + `p` inside `[data-module]` |
| Validation for `modulesCopy` in `validateConfig` | **No** — optional field; bad shape skipped with `[VELORIQ:warn]` |
| Other `clients/*/client.config.js` migrations | **No** — only **`food-creator-demo`** has `modulesCopy` today |
| Preset merge of `modulesCopy` | **No** |
| `demoData`, module routes, backends | **No** — separate Phase 2+ / Phase 3+ work |
| Asset wiring | **No** |

**Runtime reference:** engine at **`2f37c29`**; **`food-creator-demo`** migrated; other bundles omit `modulesCopy` until opted in.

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

## FOOD-CREATOR V1 — WEEKLY RESERVATION + PAYPAL (SUPABASE) — PLAN ONLY

**Status:** Design approved pending — **do not implement** until operator sign-off. **Scope:** `food-creator-demo` bundle only. **Stack:** HTML/CSS/vanilla JS + Supabase (Postgres + RLS + RPC + Edge Functions) + **PayPal Checkout only**. **Explicitly out:** n8n, Stripe, bank transfer, manual/offline payment methods, WhatsApp Business API, delivery/courier APIs, engine/`index.html` changes, other `clients/*` bundles.

**Goal:** Fluid **reserve → PayPal pay → confirm** flow. Reservations persist in Supabase; **portions decrease only after successful payment**; creator dashboard counts **paid** reservations only for production quantities.

### 1. Supabase tables needed

All tables use prefix `fc_` (food-creator) to avoid collisions if VELORIQ adds other vertical backends later. Every row is scoped by `client_slug` (V1 constant: `food-creator-demo`).

| Table | Purpose |
|-------|---------|
| `fc_clients` | Tenant metadata (slug, display name, timezone, optional dashboard secret hash) |
| `fc_menu_cycles` | One published week (open/closed, label, dates) |
| `fc_menu_items` | Dish slot within a cycle (day, name, max portions, unit, window options JSON) |
| `fc_reservations` | Follower booking rows (immutable audit trail) |

**Optional V1 view (no extra table):** `fc_menu_items_with_stats` — `menu_items` + `SUM(quantity) WHERE status = 'paid'` → `remaining_display`; separate `pending_checkout` sum for server checks.

**Do not add in V1:** Stripe, bank transfer, manual payment, users/auth profiles, dish-request votes, loyalty points, WhatsApp message log, delivery routing, n8n webhooks, refunds, subscriptions, marketplace payouts, creator commissions, multi-vendor splits.

### 2. Reservation data model

**`fc_clients`**

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` PK | |
| `slug` | `text` UNIQUE | e.g. `food-creator-demo` |
| `brand_name` | `text` | Sakina Kitchen |
| `dashboard_token_hash` | `text` nullable | bcrypt/SHA of shared creator link token (V1 simple gate) |
| `created_at` | `timestamptz` | |

**`fc_menu_cycles`**

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` PK | |
| `client_slug` | `text` FK → `fc_clients.slug` | |
| `label` | `text` | e.g. `Week of 26 May` |
| `status` | `text` | `draft` \| `open` \| `closed` — only `open` accepts reservations |
| `week_start` | `date` | |
| `week_end` | `date` nullable | |
| `created_at` | `timestamptz` | |

**`fc_menu_items`**

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` PK | |
| `cycle_id` | `uuid` FK → `fc_menu_cycles.id` | |
| `client_slug` | `text` | denormalized for RLS |
| `dish_key` | `text` | stable key: `monday`, `tuesday`, `thursday`, `friday` (matches current HTML `data-dish-id`) |
| `day_label` | `text` | Monday, Tuesday, … |
| `dish_name` | `text` | Fish Pastilla, … |
| `unit_price` | `numeric(10,2)` | price per portion/box (PayPal line amount) |
| `currency` | `text` | ISO code, default `EUR` |
| `max_portions` | `int` | hard cap for cycle |
| `unit_label` | `text` | `portions` \| `boxes` |
| `pickup_windows` | `jsonb` | string array |
| `delivery_windows` | `jsonb` | string array |
| `sort_order` | `int` | card order |
| `is_active` | `boolean` | false = hidden/disabled regardless of stock |

**`fc_reservations`**

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` PK | |
| `client_slug` | `text` | |
| `cycle_id` | `uuid` FK | |
| `menu_item_id` | `uuid` FK → `fc_menu_items.id` | |
| `customer_name` | `text` | required, trimmed |
| `customer_phone` | `text` | required, digits normalized in app |
| `quantity` | `int` | 1–5 (match current UI cap) |
| `fulfillment` | `text` | `pickup` \| `delivery` |
| `time_window` | `text` | selected slot label |
| `day_label` | `text` | snapshot at booking time |
| `dish_name` | `text` | snapshot at booking time |
| `status` | `text` | **`pending_payment`** \| **`paid`** \| **`cancelled`** \| **`payment_failed`** |
| `payment_status` | `text` | PayPal lifecycle detail (see below) |
| `paypal_order_id` | `text` nullable | PayPal Order ID after order create |
| `amount` | `numeric(10,2)` | total charged = `quantity × unit_price` at booking time |
| `currency` | `text` | e.g. `EUR` (copied from menu item) |
| `paid_at` | `timestamptz` nullable | set when capture succeeds |
| `payment_expires_at` | `timestamptz` nullable | pending checkout TTL (e.g. +15 min) |
| `created_at` | `timestamptz` | |
| `updated_at` | `timestamptz` | |

**Reservation `status` (canonical lifecycle):**

| `status` | Meaning |
|--------|---------|
| `pending_payment` | Booking saved; PayPal not completed yet — **does not reduce public remaining** |
| `paid` | PayPal capture succeeded — **counts toward portions and dashboard production** |
| `cancelled` | User or system voided before/during checkout — no charge, no portion impact |
| `payment_failed` | PayPal error or capture failure after attempt — no portion impact |

**`payment_status` (PayPal detail, separate from reservation status):**

| `payment_status` | Typical paired `status` |
|------------------|-------------------------|
| `unpaid` | `pending_payment` (row created, order not created yet) |
| `paypal_created` | `pending_payment` (PayPal order created, awaiting approval) |
| `paypal_approved` | `pending_payment` (user approved in PayPal UI, capture pending) |
| `paypal_captured` | `paid` |
| `paypal_cancelled` | `cancelled` |
| `paypal_failed` | `payment_failed` |
| `expired` | `cancelled` (checkout TTL elapsed) |

**Payment method:** PayPal only — no bank transfer, Stripe, cash-on-pickup, or manual mark-paid in V1.

### 3. Exact follower flow (Weekly Menu → PayPal → confirmed)

```mermaid
sequenceDiagram
  participant F as Follower browser
  participant SB as Supabase
  participant EF as Edge Function
  participant PP as PayPal
  F->>SB: get_weekly_menu (remaining = paid only)
  SB-->>F: Menu cards
  F->>F: Reserve → modal (name, phone, dish, day, qty, pickup/delivery, window)
  F->>SB: RPC create_reservation_pending(...)
  Note over SB: status=pending_payment, does NOT reduce public remaining
  SB-->>F: reservation_id, amount, currency
  F->>EF: paypal-create-order(reservation_id)
  EF->>PP: Create Order
  PP-->>EF: paypal_order_id
  EF->>SB: Update paypal_order_id, payment_status=paypal_created
  EF-->>F: order id for PayPal JS SDK
  F->>PP: Pay with PayPal (popup/redirect)
  alt User approves
    PP-->>F: onApprove
    F->>EF: paypal-capture-order(reservation_id)
    EF->>PP: Capture payment
    PP-->>EF: success
    EF->>SB: status=paid, paid_at, payment_status=paypal_captured
    SB-->>F: confirmation + new remaining (paid sum)
    F->>F: Show success, refresh sold-out if needed
  else User closes / cancels / error / timeout
    F->>F: Show recovery or failure UI
    SB->>SB: status cancelled or payment_failed (see §3b)
  end
```

**Load (page init):**

1. Supabase JS + PayPal JS SDK (CDN).
2. Public config: `supabase-config.js` (URL + anon key), `paypal-config.js` (**client ID only** — sandbox first).
3. `get_weekly_menu` → `remaining_display = max_portions - SUM(quantity WHERE status = 'paid')` only.
4. Render cards; show price per dish (`unit_price × qty` in modal).

**Step A — Reserve (modal submit, before payment):**

1. Validate name, phone, qty, fulfillment, window.
2. RPC **`create_reservation_pending`**: insert row `status = pending_payment`, `payment_status = unpaid`, compute `amount`/`currency`, set `payment_expires_at` (+15 min).
3. **Checkout capacity check (server):** `SUM(quantity) WHERE status IN ('paid','pending_payment') + qty <= max_portions` — prevents oversell while PayPal open; **does not** change follower-visible remaining until `paid`.
4. Return `reservation_id` → open PayPal step (do not show final confirmation yet).

**Step B — Pay with PayPal:**

1. Edge Function **`paypal-create-order`**: uses PayPal **secret** from Supabase secrets; creates order for `amount`/`currency`; stores `paypal_order_id`; `payment_status = paypal_created`.
2. Frontend: `paypal.Buttons` → `createOrder` / `onApprove` → call **`paypal-capture-order`**.
3. On capture success: Edge Function sets `status = paid`, `paid_at = now()`, `payment_status = paypal_captured`.
4. UI: confirmation panel + refresh menu remaining (now includes this booking).

**Critical rule:** Public **remaining portions** and **sold-out** on menu cards use **`paid` only**. `pending_payment` rows are invisible to other followers’ stock counts.

### 3b. Payment failure handling

| Scenario | User experience | DB outcome |
|----------|-----------------|------------|
| **User closes PayPal popup** | “Payment not completed” + **Retry PayPal** or **Cancel reservation** | Stays `pending_payment` until TTL; optional client calls `cancel_reservation` |
| **User cancels in PayPal** | Same as above | `status = cancelled`, `payment_status = paypal_cancelled` |
| **PayPal SDK / API error** | Error message + retry if still pending | `status = payment_failed`, `payment_status = paypal_failed` |
| **Payment timeout** (`payment_expires_at` passed) | Menu shows item available again; pending row dead | Scheduled/manual `expire_pending_reservations` → `status = cancelled`, `payment_status = expired` |
| **Capture fails after approve** | “Payment could not be completed” | `payment_failed`; do not set `paid` |
| **Double capture attempt** | Idempotent capture on same `paypal_order_id` | No duplicate `paid` rows |

**Retry:** If `pending_payment` and not expired, follower can resume PayPal for same `reservation_id` without creating a new row.

**Remove in V1:** fake in-memory production totals; WhatsApp remains **manual** preview copy (“send confirmation yourself”) until WhatsApp API phase.

### 4. Creator dashboard flow (`creator-dashboard.html` — new file, post-approval)

```mermaid
flowchart LR
  A[Creator opens dashboard URL] --> B{Token in query?}
  B -->|valid| C[Load reservations for open cycle]
  B -->|invalid| D[Access denied message]
  C --> E[By day totals]
  C --> F[Pickup list]
  C --> G[Delivery list]
  C --> H[Export-friendly table phone + name]
```

**URL (planned):** `/clients/food-creator-demo/creator-dashboard.html?token=<shared_secret>`

**Panels:**

| Panel | Data source |
|-------|-------------|
| Reservations by day | `WHERE status = 'paid'` — `GROUP BY day_label, dish_name`, `SUM(quantity)` |
| Total portions (production) | **`paid` only** — per dish + grand total |
| Pickup list | `paid` + `fulfillment = 'pickup'` |
| Delivery list | `paid` + `fulfillment = 'delivery'` |
| Pending payments (ops) | Optional secondary table: `pending_payment` / `payment_failed` for follow-up |
| Customer contact | `customer_name`, `customer_phone`, `amount`, `paid_at` |

**Refresh:** manual button or 30s poll (no Realtime required in V1). **No engine shell** — standalone page like `weekly-menu.html`.

**RPC / policy:** `get_creator_dashboard(cycle_id, token)` or SELECT via RLS where `request.jwt` / custom claim is **not** used in V1 — use **shared dashboard token** verified in RPC (compare hash) to avoid exposing reservation PII to anon followers.

### 5. Sold-out logic

| Layer | Rule |
|-------|------|
| **Display remaining (public)** | `max_portions - SUM(quantity) WHERE status = 'paid'` — **pending_payment does not reduce displayed stock** |
| **Checkout eligibility (server)** | On `create_reservation_pending`: `SUM(quantity) WHERE status IN ('paid','pending_payment') + qty <= max_portions` |
| **Sold out (UI)** | Display remaining `<= 0` OR `is_active = false` OR cycle not `open` |
| **After PayPal capture** | Row becomes `paid` → display remaining decreases; may trigger sold-out |
| **Expired pending** | Released from checkout pool → does not become `paid` |

**Pre-seeded sold out (Tuesday):** seed `max_portions = 0` or `is_active = false` for `dish_key = 'tuesday'`.

### 6. Security assumptions (V1)

| Topic | Assumption |
|-------|------------|
| **No secret keys in frontend** | Only Supabase **anon** key + PayPal **client ID** in browser; PayPal **secret**, Supabase **service role**, and webhook secrets live in **Supabase Edge Function secrets** only |
| **PayPal environment** | **Sandbox first** (`paypal-config.js` + Edge secrets); switch to live credentials only for production deploy |
| **Anon key in frontend** | Acceptable with strict RLS + RPC/Edge-only payment state changes |
| **Follower permissions** | Anon: read menu; create pending via RPC; **cannot** set `status = paid` directly — only Edge Function after verified capture |
| **PII + payment metadata** | Name, phone, `paypal_order_id`, `amount` stored in Supabase |
| **Creator dashboard** | Shared URL token (hashed); reads paid + optional pending/failed lists |
| **Idempotency** | Capture handler checks current `status` before promoting to `paid` |
| **Amount tampering** | Server recomputes `amount` from `menu_item.unit_price × quantity`; PayPal order created from DB values, not client-posted totals |
| **Multi-tenant** | `client_slug` on all rows; RLS scoped to `food-creator-demo` |

### 7. What stays manual in V1

| Task | How |
|------|-----|
| Create / publish weekly menu | Supabase SQL seed or Table Editor (`fc_menu_cycles`, `fc_menu_items`) |
| Open / close reservations | Set `fc_menu_cycles.status` to `open` or `closed` |
| Confirm follower on WhatsApp | Creator copies phone from dashboard (**paid** list) and messages manually |
| PayPal sandbox ↔ live switch | Operator updates Edge secrets + `paypal-config.js` client ID |
| Expire stale `pending_payment` | SQL cron or manual run of `expire_pending_reservations` (V1 acceptable manual) |
| Dashboard access | Share link with `?token=`; rotate token in DB if leaked |
| Sakina branding / copy tweaks | Edit HTML/CSS or seed data |
| Supabase project setup | Operator creates project, runs `schema.sql`, adds keys locally |

### 8. What is not included yet

- **Refunds** (PayPal or manual)
- **Subscriptions** / recurring weekly billing
- **Marketplace payouts** / PayPal partner split
- **Creator commissions** / multi-vendor split payments
- **Stripe**, bank transfer, cash, or manual “mark as paid”
- n8n or workflow automation
- WhatsApp Business API (confirmations stay manual)
- Delivery driver APIs
- Supabase Auth for followers/creators
- Post-payment cancel / amend
- Community dish-request voting persistence
- Engine integration (`?client=` does not load weekly menu)
- Realtime subscriptions
- Multi-creator self-serve onboarding
- GDPR/consent banners (production note)
- Automated reminders / loyalty

### Exact implementation steps (after approval)

| Step | Deliverable | Touches |
|------|-------------|---------|
| **A** | `supabase/schema.sql` — tables, RLS, views, RPCs: `create_reservation_pending`, `cancel_reservation`, `get_weekly_menu`, `get_creator_dashboard`, `expire_pending_reservations` | New |
| **B** | `supabase/seed.sql` — Sakina cycle + dishes with `unit_price`/`currency` | New |
| **C** | Edge Functions `paypal-create-order`, `paypal-capture-order` + Supabase secrets (PayPal sandbox) | New |
| **D** | `.gitignore` + `js/supabase-config.example.js` + `js/paypal-config.example.js` (client ID only) | New |
| **E** | `weekly-menu.html` — reserve modal → pending → PayPal buttons → capture → confirm; remaining = **paid** only | Edit |
| **F** | `creator-dashboard.html` — production totals and lists = **`paid` only**; optional pending/failed panel | New |
| **G** | README — sandbox setup, PayPal developer app, failure UX | Edit |
| **H** | Smoke test: reserve → PayPal sandbox pay → `paid` → portions down → dashboard updated; cancel/timeout paths | Manual QA |

**Forbidden during implementation (unless explicitly expanded):** `engine/*`, `index.html`, `client.config.js`, `presets/*`, `package.json`, other `clients/*`.

### Risks

| Risk | Mitigation |
|------|------------|
| Anon key + misconfigured RLS exposes all reservations | No direct table INSERT for anon; dashboard via token RPC; review policies before public URL |
| Public demo URL spam reservations | Keep URL private; optional honeypot field; add rate limit in V2 |
| Phone PII in demo project | Use test numbers in docs; clear “demo database” banner |
| Portion race at last unit | Pending checkout pool + transactional RPC; display remains **paid-only** |
| PayPal popup abandoned | TTL + `expired` cleanup; pending does not block stock display |
| Oversell if pending excluded from check | `create_reservation_pending` includes `paid + pending_payment` in capacity check |
| Amount mismatch / tampering | Server-side `amount`; Edge creates PayPal order from DB |
| Live vs sandbox mismatch | Document env switch; never commit secrets |
| Drift between HTML dish keys and DB seed | Seed `dish_key` matches `data-dish-id` |
| Creator token in query string leaks via Referer | HTTPS; rotate token |

### Proposed commit message (implementation phase, not this planning commit)

```text
feat(food-creator-demo): V1 reservations with PayPal checkout

Supabase persistence, paid-only portion counts, sandbox PayPal via Edge Functions.
No engine, Stripe, bank transfer, or n8n.
```

### Proposed commit message (this planning update only)

```text
docs(food-creator-demo): plan PayPal-only V1 reservation payment flow

Define states, paid-only inventory rule, Edge Functions, and failure handling.
```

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
- Prospecting Factory spec (Maps intake → bundle) — **documented** (`1d012d3`); generator, API, CRM — **not implemented**
- Prospecting and lead generation system — factory system (post Phase 1; spec started)
- Phase 2 `modulesCopy` — **engine done** (`2f37c29`); **first bundle** `food-creator-demo` migrated; other clients optional
- Real backend not yet implemented (except **planned** food-creator Supabase V1 — see **FOOD-CREATOR V1**; not wired)
- Food-creator weekly reservation V1 (Supabase + PayPal) — **plan only**; implementation pending approval
