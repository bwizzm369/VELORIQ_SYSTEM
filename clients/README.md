# Client bundles (`clients/<slug>/`)

VELORIQ factory layout: **one shared engine**, **one bundle per client**. Each bundle holds that client’s config and optional assets — never a copy of the engine.

**This document is convention only** — no runtime, loader, or preset-merge changes. Behavior is unchanged from commit `69259e7` (bundle docs); asset strategy adds rules only — still no wiring.

Full technical contract: **`PROJECT_MAP.md`** → **PHASE 1 — CLIENT BUNDLE SYSTEM** and **Asset Isolation Strategy**.

---

## 1. What belongs inside `clients/<slug>/`

| File / folder | Required | Notes |
|---------------|----------|--------|
| `client.config.js` | **Yes** | Sets `window.CLIENT_CONFIG` (same Phase 0 contract as root). |
| `assets/` | No | Client-only images, logos, etc. Not loaded by engine yet — reserved for future wiring. |
| `client.theme.css` | No | Optional CSS overrides (scaffold only — not linked by `index.html` today). |
| `README.md` | No | Per-client operator notes. |

**Example:** `clients/veloriq-template/` is the reference template bundle. Vertical demos: **`restaurant-demo`**, **`beauty-demo`**, **`wellness-demo`**. Real client: **`mr-shawarma`**.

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

# Real client (Mr Shawarma)
http://localhost:<port>/?client=mr-shawarma
```

When using **`npx serve`** or static servers that redirect `/index.html` to `/`, use **`/?client=<slug>`** so the query string reaches `client-loader.js`. `/index.html?client=<slug>` may redirect to `/` and **drop** the query (bundle will not load).

If the bundle script fails to load, the engine falls back to root `client.config.js`.
