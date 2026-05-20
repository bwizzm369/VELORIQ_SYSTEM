# restaurant-demo

First **vertical** client bundle — generic restaurant / café / dark-kitchen demo.

| Field | Value |
|-------|--------|
| Slug | `restaurant-demo` |
| Brand | Table & Kitchen |
| Industry | `restaurant` |
| Modules | ordering, qrMenu, dashboard, loyalty, whatsapp, **kitchen** (all enabled) |

## Preview

```text
http://localhost:<port>/?client=restaurant-demo
```

When using **`npx serve`** or static servers that redirect `/index.html` to `/`, use **`/?client=restaurant-demo`** (not `/index.html?client=restaurant-demo`) so the query string reaches `client-loader.js`.

Default localhost (no query) still loads root `client.config.js` — unchanged.

## Assets

`assets/` is scaffold only. Files placed here follow the asset isolation strategy in `PROJECT_MAP.md` but are **not** loaded by the engine yet.

## WhatsApp (demo placeholder)

- **`whatsapp: "393000000000"`** in `client.config.js` is a **demo placeholder** only.
- It is **not** a production WhatsApp number.
- **Replace** with the client’s real number (digits only, country code, no `+`) before client delivery.

## Notes

- Self-contained config — no preset merge.
- `clientId` must stay `restaurant-demo` (matches folder slug and `?client=` param).
