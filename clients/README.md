# Client bundles (`clients/<slug>/`)

VELORIQ factory layout: **one shared engine**, **one bundle per client**. Each bundle holds that client’s config and optional assets — never a copy of the engine.

**This document is convention only** — no runtime, loader, or preset-merge changes. Behavior is unchanged from commit `69259e7` (bundle docs); asset strategy adds rules only — still no wiring.

Full technical contract: **`PROJECT_MAP.md`** → **PHASE 1 — CLIENT BUNDLE SYSTEM**, **Asset Isolation Strategy**, and **Phase 2 — Client-branded module surfaces**.

---

## Phase 2 — modulesCopy

**Status:** **Engine support live** (`engine/engine.js`, `2f37c29`). **`food-creator-demo`** uses branded module cards via `modulesCopy`; all other bundles still show generic HTML card titles until migrated.

### Why

Module cards in the shared HTML shell still say generic names like *Online Ordering* and *QR Menu*. For **`food-creator-demo`** (Sakina Kitchen), that hides weekly reservations, production planning, and creator positioning already described in bundle `copy` and README.

### Future optional field

Add to `window.CLIENT_CONFIG` when engine supports it:

```js
modulesCopy: {
  ordering: { title: "...", body: "..." },
  qrMenu:   { title: "...", body: "..." },
  kitchen:  { title: "...", body: "..." },
  whatsapp: { title: "...", body: "..." },
  loyalty:  { title: "...", body: "..." },
  dashboard:{ title: "...", body: "..." }
}
```

Keys = module ids (`ordering`, `qrMenu`, `dashboard`, `loyalty`, `whatsapp`, `kitchen`). Each entry needs **`title`** and **`body`** strings.

### Fallback

| Situation | Result |
|-----------|--------|
| No `modulesCopy` | Generic HTML card text (today’s behavior) |
| Missing key for a module | Generic HTML for that card |
| Missing `title` or `body` on an entry | Generic HTML for that field |

Existing demos (`restaurant-demo`, `beauty-demo`, etc.) **unchanged** until you add `modulesCopy`.

### Reference: food-creator-demo (migrated)

| Module | title | body (short) |
|--------|-------|----------------|
| ordering | Weekly Reservations | Reserve dishes before production |
| qrMenu | Weekly Menu Calendar | Mon–Fri creator menu |
| kitchen | Production Planning | Portions per day |
| whatsapp | Reservation Confirmation | Confirm + remind before pickup |
| loyalty | Audience Comeback | Next week’s menu |
| dashboard | Creator Dashboard | Reservations, sold-out, pickup/delivery windows |

Full strings: **`PROJECT_MAP.md`** → Phase 2 — Client-branded module surfaces §2.

### Migration

- Opt-in per bundle; no required updates to current configs.
- Do not fork `index.html` per client.
- `copy.modulesSection` remains the **section** intro; `modulesCopy` is **per card**.

### Engine behavior (implemented)

- Runs only when config validates and `modulesCopy` is a non-array object.
- For each key: if module is **enabled** (`modules[id] === true`) and `title` / `body` are non-empty strings, updates that card’s `h3` / `p`.
- Unknown keys → `[VELORIQ:warn]`, ignored.
- Disabled modules → `modulesCopy` ignored for that id.
- No `modulesCopy` on config → cards unchanged (same as before Phase 2).

### Not migrated yet

Other bundle `client.config.js` files (restaurant/beauty/wellness/mr-shawarma), preset merge, `validateConfig` schema for `modulesCopy`.

---

## 1. What belongs inside `clients/<slug>/`

| File / folder | Required | Notes |
|---------------|----------|--------|
| `client.config.js` | **Yes** | Sets `window.CLIENT_CONFIG` (same Phase 0 contract as root). |
| `assets/` | No | Client-only images, logos, etc. Not loaded by engine yet — reserved for future wiring. |
| `client.theme.css` | No | Optional CSS overrides (scaffold only — not linked by `index.html` today). |
| `README.md` | No | Per-client operator notes. |

**Example:** `clients/veloriq-template/` is the reference template bundle. Vertical demos: **`restaurant-demo`**, **`beauty-demo`**, **`wellness-demo`**, **`food-creator-demo`** (creator-led food planning; **branded module cards** via `modulesCopy`). Real client: **`mr-shawarma`**.

**Demo WhatsApp placeholders:** `393000000000` in vertical bundle configs is a **demo placeholder** — not a production number; replace before client delivery.

---

## 2. What must never be duplicated

Do **not** put these inside a client folder:

- `index.html` / engine shell
- `engine/engine.js`, `engine/base.css`, `engine/client-loader.js`
- Shared module logic or validation
- Another client’s config or assets
- Preset merge logic (`presets/` stays separate; not merged at runtime yet)

If it applies to **every** client, it belongs under **`engine/`** or repo root — not under `clients/<slug>/`.

---

## 3. How `client.config.js` is treated

| Location | When it loads |
|----------|----------------|
| **`/client.config.js`** (repo root) | Default — no `?client=` query (normal localhost). |
| **`clients/<slug>/client.config.js`** | `?client=<slug>` with a valid slug. |

Both files must follow the same config contract. After load, the engine treats them identically.

**Inside the bundle file:** set `clientId` to the **same value as the folder slug** (e.g. folder `acme-bistro` → `clientId: "acme-bistro"`).

---

## 4. Asset isolation rules

Short rules — see **§ Asset Isolation Strategy** below for the full checklist.

- Keep client assets in **`clients/<slug>/assets/`** only.
- Do not store client logos in `engine/` or at repo root.
- When assets are wired later, use **bundle-relative** paths in config (e.g. `assets/logo.svg`) — not repo-root or cross-client paths.
- One client bundle must not depend on, read, or overwrite another client’s files.

---

## Asset Isolation Strategy (documentation only)

Rules for client assets **before** any engine or build wiring. Adding files under `assets/` has **no runtime effect** today.

### Where assets live

```text
clients/<slug>/assets/
```

Optional subfolders: `logos/`, `hero/`, `menu/`, `icons/`, `qr/` — always inside the same bundle.

### Allowed asset types

| Type | Examples |
|------|----------|
| Logo | `logo.svg`, `logo-mark.png` |
| Hero | `hero-banner.webp` |
| Menu / product | `dish-margherita.webp`, `product-serum.png` |
| Icons | `icon-whatsapp.svg`, `favicon.ico` |
| QR | `qr-menu-main.png`, `qr-ordering.svg` |

Use SVG, PNG, WebP, or ICO. No scripts or executables in `assets/`.

### File naming

- **Format:** `lowercase-kebab-case.ext`
- **Good:** `hero-banner.webp`, `qr-menu-table-01.png`
- **Avoid:** spaces, uppercase, `logo_FINAL_v2.png`, ambiguous names

### Path convention (future config references)

When config later references assets, paths are **relative to the bundle root** (`clients/<slug>/`):

| OK | Not OK |
|----|--------|
| `assets/logo.svg` | `clients/acme-bistro/assets/logo.svg` |
| `assets/hero/hero-banner.webp` | `../veloriq-template/assets/logo.svg` |
| | `/assets/logo.svg` |

Wiring must be **explicit** (named config field or build step) — never automatic folder scanning.

### No shared asset mutation

- Each client owns only **`clients/<slug>/assets/`**.
- Never copy-over or symlink into another client’s bundle.
- Shared factory visuals for all clients belong in **`engine/`** (or a future shared factory path), not inside one client’s `assets/`.

### Not implemented yet

| Item | Status |
|------|--------|
| Engine reads bundle assets | **No** |
| Asset auto-loader / glob scan | **No** |
| Preset merge for assets | **No** |
| `client.theme.css` linked by shell | **No** |

Future wiring: config declares paths → engine or build resolves them deliberately. No “magic” discovery or cross-client fallbacks.

---

## 5. Drift risk (root config vs client config)

Two configs can exist for the same demo (e.g. root + `clients/veloriq-template/`). They **will drift** if you edit only one.

| You edit… | Affects… |
|-----------|----------|
| Root `client.config.js` | `http://localhost:<port>/` (no query) |
| `clients/<slug>/client.config.js` | `http://localhost:<port>/?client=<slug>` |

**Practice:**

- Pick which file is **canonical** for a given client.
- When root should mirror a bundle, **sync both** after changes.
- Always smoke-test the URL you care about (with and without `?client=`).

---

## 6. Naming rules (must match hardened slug resolver)

Folder name, `?client=` value, and `clientId` in config should all match.

**Allowed:** lowercase letters, digits, hyphens; shape like `acme-bistro` or `veloriq-template`.

**Not allowed:**

- Uppercase (`Veloriq-template`)
- Spaces, `%`, `/`, `\`, `.`, `..`
- Leading/trailing hyphens (`-bad`, `bad-`)
- Double hyphens between segments (`bad--slug`)
- Whole slug `javascript`, `vbscript`, or `data`
- Longer than **64** characters

Invalid `?client=` values fall back to **root** `client.config.js` (see Step 3 in `PROJECT_MAP.md`).

---

## 7. Presets — out of scope

- Files under **`presets/`** are **not** merged into bundle configs by the loader.
- Each `client.config.js` must be **complete** on its own for now (copy preset values manually if needed).
- Preset merge is a future Phase 1 **implementation** step — not part of this convention.

---

## Quick preview

```text
# Default (root config)
http://localhost:<port>/

# Factory bundle (template)
http://localhost:<port>/?client=veloriq-template

# First vertical (restaurant)
http://localhost:<port>/?client=restaurant-demo

# Second vertical (beauty / aesthetic)
http://localhost:<port>/?client=beauty-demo

# Third vertical (wellness / spa)
http://localhost:<port>/?client=wellness-demo

# Creator-led food planning (Sakina Kitchen — modulesCopy branded cards)
http://localhost:<port>/?client=food-creator-demo

# Sakina Kitchen — Weekly Menu clickable MVP (follower-facing, not engine; demo only — nothing saved)
http://localhost:<port>/clients/food-creator-demo/weekly-menu.html

# Real client (Mr Shawarma)
http://localhost:<port>/?client=mr-shawarma
```

When using **`npx serve`** or static servers that redirect `/index.html` to `/`, use **`/?client=<slug>`** so the query string reaches `client-loader.js`. `/index.html?client=<slug>` may redirect to `/` and **drop** the query (bundle will not load).

If the bundle script fails to load, the engine falls back to root `client.config.js`.

---

## Prospecting Factory (operator workflow)

**Documentation only** — no generator, no Maps API, no scraping. Full spec: **`PROJECT_MAP.md`** → **Prospecting Factory — specification**.

**Goal:** Turn prospect / Google Maps business info into a personalized bundle:

```text
clients/<slug>/
  client.config.js
  README.md
  assets/.gitkeep
```

Preview: **`http://localhost:<port>/?client=<slug>`**

---

### 1. Collect prospect input

| Field | Required |
|-------|----------|
| Business name (Maps listing title) | Yes |
| Google Maps primary category | Yes |
| Full address + city/country | Yes |
| Phone | Yes |
| Website / Instagram | Recommended |
| Opening hours | Recommended |
| Reviews summary (rating, count, 2–3 themes) | Recommended |
| Photos notes (for future assets) | Optional |
| Vertical: `restaurant` / `beauty` / `wellness` / `template` | Yes |
| WhatsApp (real or demo placeholder) | Yes before external send |

---

### 2. Google Maps — manual paste format

Copy from the browser into notes or the bundle `README.md`:

```text
=== VELORIQ MAPS INTAKE ===
Captured: YYYY-MM-DD
Operator: <name>

BUSINESS_NAME: <exact listing title>
MAPS_CATEGORY: <primary category>
ADDRESS: <full line>
PHONE: <as on Maps>
WEBSITE: <url or NONE>
INSTAGRAM: <url or @handle or NONE>
HOURS:
  <paste hours block>

RATING: <e.g. 4.6>
REVIEW_COUNT: <e.g. 128>
REVIEWS_SUMMARY:
  - Theme 1
  - Theme 2

PHOTOS_NOTES:
  - ...

MAPS_URL: <optional>
NOTES: <free text>
=== END ===
```

Do **not** paste full review text — summarize themes only.

---

### 3. Slug rules

Must match Step 3 loader (see **§ 6. Naming rules** above).

1. Lowercase business name → words joined with hyphens (`mr-shawarma`).
2. ASCII only; transliterate accents (`lumiere-aesthetic`).
3. If taken: add city or `-2` (`bella-pizza-roma`).
4. Folder name = `clientId` = `?client=` value.

Do not reuse: `veloriq-template`, `restaurant-demo`, `beauty-demo`, `wellness-demo`, `food-creator-demo`, `mr-shawarma`.

---

### 4. Pick vertical (`industry`)

| Maps category (typical) | `industry` | Copy from |
|-------------------------|------------|-----------|
| Restaurant, café, fast food, kebab, bar | `restaurant` | `restaurant-demo` |
| Salon, aesthetic, nails, barber | `beauty` | `beauty-demo` |
| Spa, massage, wellness | `wellness` | `wellness-demo` |
| Unclear / internal | `template` | `veloriq-template` |

Set `businessType` to a short Maps-style description (metadata only today).

---

### 5. Pick modules

Default toggles (override when the prospect needs a slimmer story):

| Module | restaurant | beauty | wellness |
|--------|:----------:|:------:|:--------:|
| ordering | on | off | on |
| qrMenu | on | off | off |
| dashboard | on | on | on |
| loyalty | on | on | on |
| whatsapp | on | on | on |
| kitchen | on | off | off |

Include **all six** keys in `modules`. Turn off `kitchen` / `qrMenu` when not relevant.

---

### 6. WhatsApp

| Item | Rule |
|------|------|
| Format | Digits only, country code, no `+` (e.g. `393331234567`) |
| Demo placeholder | `393000000000` — note in README; replace before client delivery |
| `copy.demoMessage` | Mention brand; one clear demo intent; test CTA in browser |

---

### 7. Copywriting

Fill every required `copy` field (see **`PROJECT_MAP.md`** → CONFIG CONTRACT). Start from the matching `*-demo` bundle; replace with prospect-specific names and themes from `REVIEWS_SUMMARY`.

- `mockPreview`: exactly **3** cards tied to **enabled** modules.
- Tone: restaurant = speed/kitchen; beauty = experience; wellness = calm/booking.
- No lorem ipsum; no pasted Google reviews.

---

### 8. Human review checklist (before sending link)

- [ ] Slug valid; folder name = `clientId`
- [ ] No slug collision
- [ ] `industry` and modules match vertical rules
- [ ] All `copy` fields present; 3 `mockPreview` items
- [ ] WhatsApp normalized; placeholder flagged or real number tested
- [ ] Preview works: `/?client=<slug>`
- [ ] `README.md` has Maps intake + operator + date
- [ ] No edits to `engine/`, `index.html`, root `client.config.js`, or `presets/`

---

### 9. Output structure

```text
clients/<slug>/
  client.config.js    # required
  README.md           # operator + intake + preview URL
  assets/
    .gitkeep          # until logos/photos are added manually
```

---

### 10. Not automated yet

- Maps API, scraping, Instagram fetch
- Config generator / preset merge
- Asset download or engine asset wiring
- CRM pipeline
- `dist/` build

See **`PROJECT_MAP.md`** → Prospecting Factory §10 for the full list.
