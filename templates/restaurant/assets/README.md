# Client assets (restaurant template)

**Scaffold only.** Assets here are not loaded by the engine or any build until explicitly wired in config or a build step.

When you create `clients/<slug>/`, copy this folder’s rules and add files under:

```text
clients/<slug>/assets/
```

---

## What belongs here

| Type | Examples | Config reference (future) |
|------|----------|---------------------------|
| Logo | `logo.svg`, `logo-mark.png` | `assets/logo.svg` |
| Hero | `hero-banner.webp` | `assets/hero/hero-banner.webp` |
| Menu photos | `dish-signature.webp` | Named per item or category |
| Icons | `icon-whatsapp.svg` | Bundle-local only |
| QR | `qr-menu-table-01.png` | Table or venue QR artwork |

**Allowed formats:** SVG, PNG, WebP, ICO. No scripts or executables.

---

## Naming

- `lowercase-kebab-case.ext`
- **Good:** `hero-banner.webp`, `qr-menu-main.png`
- **Avoid:** spaces, `FINAL_v2`, cross-client names

Paths in future config are **relative to the bundle root** (`clients/<slug>/`):

| OK | Not OK |
|----|--------|
| `assets/logo.svg` | `clients/acme/assets/logo.svg` |
| `assets/hero/hero-banner.webp` | `../other-client/assets/logo.svg` |

---

## Isolation

- One client owns only `clients/<slug>/assets/`.
- Never symlink or copy from another client’s bundle.
- Shared factory visuals belong under `engine/`, not inside a single client’s `assets/`.

---

## Starter layout (optional)

```text
assets/
  .gitkeep
  logos/
  hero/
  menu/
  qr/
```

Full strategy: `clients/README.md` → Asset Isolation Strategy.
