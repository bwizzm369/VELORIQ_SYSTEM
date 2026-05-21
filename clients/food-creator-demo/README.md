# food-creator-demo — Sakina Kitchen

**Creator-led food planning** vertical demo for VELORIQ. This bundle is a **new demo segment** alongside restaurant, beauty, and wellness — it does **not** replace the core VELORIQ factory template or other verticals.

| Field | Value |
|-------|--------|
| Slug | `food-creator-demo` |
| Brand | Sakina Kitchen |
| Industry | `food_creator` |
| Positioning | Turn your cooking audience into weekly reservations without stress. |

## What this is (and is not)

**This is:**

- A system for food influencers and cooking creators
- Weekly menu planning and publishing
- Audience dish requests for the next cycle
- Reservation **before** production (limited portions)
- Pickup-first workflow
- Optional local delivery windows (scheduled, not on-demand rush)
- Production planning by reserved count
- WhatsApp reservation confirmation and weekly reminders
- Loyalty / reminders so followers return next week

**This is not:**

- A classic restaurant or chain
- Uber Eats / instant delivery marketplace positioning
- A “order now, deliver in 30 minutes” app

## Weekly menu workflow

1. **Audience requests** — followers suggest dishes for the upcoming week (community loop).
2. **Creator publishes** — weekly menu and available days go live (limited slots).
3. **Reservations open** — followers reserve specific dishes or pickup days while portions last.
4. **Window closes** — reservations stop before production starts (no last-minute chaos).
5. **Production** — creator prepares **only** reserved portions (kitchen = counts by day).
6. **Pickup-first** — primary handoff is scheduled pickup; optional local delivery windows if offered.
7. **WhatsApp** — confirms reservation and can nudge before the next weekly cycle.
8. **Comeback** — loyalty/reminder brings the audience back for next week’s menu.

## Module framing (config story vs shell cards)

VELORIQ module **cards in the HTML shell** still show **generic product descriptions** (not Sakina-specific). This bundle’s **client copy** (`client.config.js` → `copy`) tells the creator story. Operator mapping:

| Module id | Framed as (Sakina Kitchen) |
|-----------|----------------------------|
| `ordering` | Weekly reservation flow (dishes / days, closes before production) |
| `qrMenu` | Weekly menu calendar (what’s available this cycle) |
| `kitchen` | Production count by day (cook only what was reserved) |
| `whatsapp` | Reservation confirmation + weekly reminder |
| `loyalty` | Repeat audience and next-week comeback |
| `dashboard` | Reservations, sold-out days, pickup / delivery window tracking |

All six modules are **enabled** in config for this demo.

## Pickup-first and delivery windows

- **Default model:** scheduled **pickup** after the production window.
- **Optional:** local delivery in defined **windows** (not instant nationwide delivery).
- No claim in this demo that live routing, payments, or courier APIs exist yet.

## Preview

```text
http://localhost:<port>/?client=food-creator-demo
```

Use **`/?client=food-creator-demo`** (not `/index.html?client=...`) when the static server redirects and may drop the query string.

Default localhost without `?client=` still loads root `client.config.js` — unchanged.

## WhatsApp (demo placeholder)

- **`whatsapp: "393000000000"`** in `client.config.js` is a **demo placeholder only**.
- It is **not** Sakina Kitchen’s production WhatsApp number.
- Replace with real digits (country code, no `+`) before client-facing delivery.

## Not implemented yet

| Item | Status |
|------|--------|
| Backend / APIs | **No** |
| Payments / checkout | **No** |
| Real reservation or portion limits | **No** — demo shell + config copy only |
| Asset wiring (`assets/`) | **No** — `.gitkeep` scaffold only |
| Preset merge from `presets/` | **No** — self-contained config |
| Engine or `index.html` changes | **None** for this bundle |

## Assets

`assets/` is scaffold only (`.gitkeep`). Logos and food photography can be added later per `PROJECT_MAP.md` asset isolation rules; the engine does not load them yet.

## Notes

- `clientId` must stay `food-creator-demo` (matches folder slug and `?client=` param).
- Stable factory reference commit for this bundle: **`f8d8875`** (parent docs); bundle added after Prospecting Factory spec.
- Pattern: same Phase 0 contract as other vertical demos; **new** `industry: "food_creator"` metadata until a preset file exists.
