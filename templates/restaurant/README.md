# Restaurant factory template

**Documentation + scaffold only.** Nothing under `templates/` is loaded by the engine or any build today.

Use this folder as the **source of truth for shape and placeholders** before copying into a live client bundle or a delivery build.

---

## What this is

| Layer | Path | Loaded today? |
|-------|------|----------------|
| **Engine preview** | `clients/<slug>/client.config.js` | Yes — `/?client=<slug>` |
| **Engine menu (optional)** | `clients/<slug>/data/menu.json` | Yes — when present (`engine/engine.js`) |
| **Delivery / ops preview** | `builds/<slug>/` (future copy from bundle) | Separate static app — not this task |
| **Factory templates** | `templates/restaurant/*` | **No** — copy manually or via future generator |

Templates define **where data lives** and **which fields to fill** so prospects do not mix marketing copy, menu SKUs, business facts, and demo simulation in one file.

---

## Target bundle layout (after copy)

When onboarding a restaurant client, materialize:

```text
clients/<slug>/
  client.config.js          ← from client.config.template.js
  README.md                 ← operator notes + Maps intake (see clients/README.md)
  data/
    menu.json               ← from data/menu.template.json
    business.json           ← from data/business.template.json (optional until wired)
    demo.json               ← from data/demo.template.json (optional until wired)
    i18n.json               ← from data/i18n.template.json (delivery build only today)
  assets/
    .gitkeep                ← logos, hero, menu photos (see assets/README.md)
```

**Slug rules:** folder name = `clientId` = `?client=` value. See `clients/README.md` §6 and `PROJECT_MAP.md` → Step 3.

**Do not copy into the bundle:**

- `engine/`, root `index.html`, or another client’s files
- Files from `templates/` as-is (rename, replace placeholders, drop `.template` suffix)

---

## File map (this folder)

| Template file | Becomes in bundle | Purpose |
|---------------|-------------------|---------|
| `client.config.template.js` | `client.config.js` | Phase 0 engine contract: brand, colors, modules, marketing/preview copy |
| `data/menu.template.json` | `data/menu.json` | Categories, items, prices — guest-facing menu |
| `data/business.template.json` | `data/business.json` | Factual venue data: address, hours, phone, Maps metadata |
| `data/demo.template.json` | `data/demo.json` | Illustrative KPIs and seed queue orders for ops-style previews |
| `data/i18n.template.json` | `data/i18n.json` | Per-locale UI strings for multi-language delivery builds |
| `assets/README.md` | `assets/README.md` (optional copy) | Asset naming and isolation rules |

---

## Recommended workflow

1. **Pick slug** — e.g. `bella-pizza-roma` (valid, unique, lowercase-hyphen).
2. **Copy vertical starter** — duplicate `templates/restaurant/` mentally; create `clients/<slug>/` with renamed files.
3. **Fill `business.json` first** — legal name, address, phone, hours (Maps intake).
4. **Fill `menu.json`** — real or plausible items; keep `id` stable (kitchen/orders reference them).
5. **Author `client.config.js`** — brand story, module toggles, `copy.*`, WhatsApp (digits only).
6. **Smoke-test engine preview** — `http://localhost:<port>/?client=<slug>` (not `/index.html?client=…`).
7. **Optional: `demo.json` + `i18n.json`** — when preparing a `builds/<slug>/` delivery tree; align brand strings across config and i18n.
8. **Add assets** under `clients/<slug>/assets/` when logos/photos are ready (not auto-loaded yet).

---

## Restaurant module defaults

Typical toggles for `industry: "restaurant"` (override per prospect):

| Module | Default | Notes |
|--------|:-------:|-------|
| `ordering` | on | Online pickup/delivery flow |
| `qrMenu` | on | Table QR entry |
| `kitchen` | on | Back-of-house queue |
| `whatsapp` | on | Guest + owner contact |
| `loyalty` | on | Retention preview |
| `dashboard` | on | Owner KPIs |

Use demo WhatsApp `393000000000` only with a **README note** — replace before client delivery.

---

## References

- Bundle conventions: `clients/README.md`
- Config contract: `PROJECT_MAP.md` → CONFIG CONTRACT
- Reference bundles: `clients/restaurant-demo`, `clients/mr-shawarma`
- Delivery example (do not edit from template work): `builds/mr-shawarma/`

---

## Not in scope (this template pack)

- Preset merge from `presets/`
- Automated copy from `templates/` → `clients/`
- Engine or loader changes
- Marketing site (`landing/`)
