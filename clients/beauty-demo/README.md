# beauty-demo

Second **vertical** client bundle — generic beauty / salon / aesthetic-center demo.

| Field | Value |
|-------|--------|
| Slug | `beauty-demo` |
| Brand | Lumière Aesthetic |
| Industry | `beauty` |
| Modules | **loyalty**, **whatsapp**, **dashboard** enabled; ordering, qrMenu, kitchen disabled |

## Preview

```text
http://localhost:<port>/?client=beauty-demo
```

When using **`npx serve`** or static servers that redirect `/index.html` to `/`, use **`/?client=beauty-demo`** (not `/index.html?client=beauty-demo`) so the query string reaches `client-loader.js`.

Default localhost (no query) still loads root `client.config.js` — unchanged.

## Assets

`assets/` is scaffold only. Files placed here follow the asset isolation strategy in `PROJECT_MAP.md` but are **not** loaded by the engine yet.

## WhatsApp (demo placeholder)

- **`whatsapp: "393000000000"`** in `client.config.js` is a **demo placeholder** only.
- It is **not** a production WhatsApp number.
- **Replace** with the client’s real number (digits only, country code, no `+`) before client delivery.

## Notes

- Self-contained config — no preset merge.
- `clientId` must stay `beauty-demo` (matches folder slug and `?client=` param).
