# Client bundles (`clients/<slug>/`)

VELORIQ factory layout: **one shared engine**, **one bundle per client**. Each bundle holds that client’s config and optional assets — never a copy of the engine.

**This document is convention only** — no runtime, loader, or preset-merge changes. Behavior is unchanged from commit `908f427`.

Full technical contract: **`PROJECT_MAP.md`** → **PHASE 1 — CLIENT BUNDLE SYSTEM**.

---

## 1. What belongs inside `clients/<slug>/`

| File / folder | Required | Notes |
|---------------|----------|--------|
| `client.config.js` | **Yes** | Sets `window.CLIENT_CONFIG` (same Phase 0 contract as root). |
| `assets/` | No | Client-only images, logos, etc. Not loaded by engine yet — reserved for future wiring. |
| `client.theme.css` | No | Optional CSS overrides (scaffold only — not linked by `index.html` today). |
| `README.md` | No | Per-client operator notes. |

**Example:** `clients/veloriq-template/` is the reference template bundle.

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

- Keep client assets in **`clients/<slug>/assets/`** only.
- Do not store client logos in `engine/` or at repo root.
- When assets are wired later, use paths **inside the bundle** (e.g. `assets/logo.png`) — not paths into another client or into `engine/`.
- One client bundle must not depend on another client’s files.

---

## 5. Drift risk (root config vs client config)

Two configs can exist for the same demo (e.g. root + `clients/veloriq-template/`). They **will drift** if you edit only one.

| You edit… | Affects… |
|-----------|----------|
| Root `client.config.js` | `http://localhost:<port>/index.html` (no query) |
| `clients/<slug>/client.config.js` | `http://localhost:<port>/index.html?client=<slug>` |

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
http://localhost:<port>/index.html

# Factory bundle
http://localhost:<port>/index.html?client=veloriq-template
```

If the bundle script fails to load, the engine falls back to root `client.config.js`.
