# mr-shawarma

First **real client** bundle — Mr Shawarma (restaurant / premium street food).

| Field | Value |
|-------|--------|
| Slug | `mr-shawarma` |
| Brand | Mr Shawarma |
| Industry | `restaurant` |
| Modules | ordering, qrMenu, kitchen, whatsapp, loyalty, dashboard (all enabled) |

## Preview

```text
http://localhost:<port>/?client=mr-shawarma
```

When using **`npx serve`** or static servers that redirect `/index.html` to `/`, use **`/?client=mr-shawarma`** (not `/index.html?client=mr-shawarma`) so the query string reaches `client-loader.js`.

Default localhost (no query) still loads root `client.config.js` — unchanged.

## Assets

`assets/` is scaffold only. Files placed here follow the asset isolation strategy in `PROJECT_MAP.md` but are **not** loaded by the engine yet.

## WhatsApp (demo placeholder)

- **`whatsapp: "393000000000"`** in `client.config.js` is a **demo placeholder** only.
- It is **not** a production WhatsApp number.
- **Replace** with Mr Shawarma’s real number (digits only, country code, no `+`) before client delivery.

## Notes

- Self-contained config — no preset merge.
- `clientId` must stay `mr-shawarma` (matches folder slug and `?client=` param).
- Pattern based on `restaurant-demo`; copy and branding are client-specific.
