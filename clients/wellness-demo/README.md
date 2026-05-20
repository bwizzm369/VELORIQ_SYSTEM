# wellness-demo

Third **vertical** client bundle — generic spa / wellness / holistic-center demo.

| Field | Value |
|-------|--------|
| Slug | `wellness-demo` |
| Brand | Serene Wellness |
| Industry | `wellness` |
| Modules | **ordering**, **loyalty**, **whatsapp**, **dashboard** enabled; qrMenu, kitchen disabled |

## Modules

- **`ordering`** is intentionally enabled for **booking-style wellness sessions** (not a full F&B ordering surface in this demo).
- The current shell still shows the generic **“Online Ordering”** module card — title and body are **not** client-branded yet.
- That card may still mention menu, cart, or delivery because module cards use shared factory copy in HTML.
- **Wellness-specific framing** lives in `client.config.js` (`copy`, `mockPreview`, section labels) — not on the module card.
- This mismatch is **accepted** until a later phase adds client-branded module cards.

## Preview

```text
http://localhost:<port>/?client=wellness-demo
```

When using **`npx serve`** or static servers that redirect `/index.html` to `/`, use **`/?client=wellness-demo`** (not `/index.html?client=wellness-demo`) so the query string reaches `client-loader.js`.

Default localhost (no query) still loads root `client.config.js` — unchanged.

## Assets

`assets/` is scaffold only. Files placed here follow the asset isolation strategy in `PROJECT_MAP.md` but are **not** loaded by the engine yet.

## WhatsApp (demo placeholder)

- **`whatsapp: "393000000000"`** in `client.config.js` is a **demo placeholder** only.
- It is **not** a production WhatsApp number.
- **Replace** with the client’s real number (digits only, country code, no `+`) before client delivery.

## Notes

- Self-contained config — no preset merge.
- `clientId` must stay `wellness-demo` (matches folder slug and `?client=` param).
