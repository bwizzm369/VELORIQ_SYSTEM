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

## modulesCopy (active)

**`modulesCopy`** in `client.config.js` overrides module card **titles and bodies** in the engine shell for this bundle (Phase 2). Preview with `/?client=food-creator-demo` to see creator-branded cards (e.g. *Weekly Reservations*, *Weekly Menu Calendar*) instead of generic *Online Ordering* / *QR Menu* labels.

Other vertical demos still use HTML generic card copy until they add their own `modulesCopy`.

## Module framing

Operator mapping (aligned with `modulesCopy` on the cards):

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

**Engine demo (config + branded module cards):**

```text
http://localhost:<port>/?client=food-creator-demo
```

Use **`/?client=food-creator-demo`** (not `/index.html?client=...`) when the static server redirects and may drop the query string.

Default localhost without `?client=` still loads root `client.config.js` — unchanged.

**Weekly Menu (follower-facing):**

```text
http://localhost:<port>/clients/food-creator-demo/weekly-menu.html
```

| Phase | Status | Behavior |
|-------|--------|----------|
| **Weekly Menu MVP (browser)** | **Current** | Premium mobile UI — Mon–Fri menu incl. **Wednesday prep day** (non-reservable), reservable dish cards, simulated PayPal → confirmation; portions & stats update **in memory only** after **PayPal success** — nothing saved. **`weekly-menu.html`** supports static **EN / FR / AR / ES** language switching (inline dictionary, no translation API). Arabic uses RTL layout. |
| **V1 Supabase + PayPal** | **Planned — not implemented** | Real Supabase persistence + PayPal sandbox/live API. See **V1 plan** below. |

**Weekly Menu MVP flow (current):**

1. Tap **Reserve** on a dish  
2. Quantity, pickup/delivery, window, name, phone  
3. **Continue to PayPal** → `pending_payment` (simulated — **no real payment**)  
4. **Simulate PayPal Success** → `paid` → portions decrease, production stats update, WhatsApp preview  
5. **Cancel** or **Simulate payment failed** → no confirmation, portions unchanged  

Disclaimer on page: *Demo only — PayPal payment is simulated. No real payment is made.*

**Languages (Weekly Menu):** Use the top bar **EN | FR | AR | ES** on `weekly-menu.html`. Copy lives in an inline `I18N` object in that file — no `fetch`, `localStorage`, or external translation service. Technical reservation statuses (`pending_payment`, `paid`, `payment_failed`) stay in English in the UI.

**Planned creator dashboard (V1):**

```text
http://localhost:<port>/clients/food-creator-demo/creator-dashboard.html?token=<creator_secret>
```

---

## V1 reservation + PayPal — technical plan (approval pending)

**Stack:** vanilla HTML/CSS/JS + Supabase + **PayPal Checkout only** + Supabase Edge Functions (PayPal secret). **No** n8n, Stripe, bank transfer, manual payments, WhatsApp API, delivery API, or engine changes.

Canonical spec: **`PROJECT_MAP.md` → FOOD-CREATOR V1 — WEEKLY RESERVATION + PAYPAL**.

### Exact follower flow (target)

1. **Weekly Menu** — open `weekly-menu.html`
2. **Reserve** — modal: name, phone, dish, day, quantity, pickup/delivery, time window
3. **Pay with PayPal** — sandbox first; PayPal JS SDK + Edge Functions (no secrets in browser)
4. **PayPal success** → capture → reservation **`paid`**
5. **Confirmed** — success UI; **portions reduced on card** (paid count only)
6. Creator **dashboard** updates on next refresh (paid rows only)

**Rule:** Available portions on the menu **do not decrease** until payment succeeds (`status = paid`). Pending checkouts are hidden from stock display but count toward server checkout capacity.

### Reservation states

| `status` | Counts toward production? | Counts toward public remaining? |
|----------|---------------------------|--------------------------------|
| `pending_payment` | No | **No** |
| `paid` | **Yes** | **Yes** |
| `cancelled` | No | No |
| `payment_failed` | No | No |

### Payment fields (`fc_reservations`)

| Field | Purpose |
|-------|---------|
| `paypal_order_id` | PayPal Order ID |
| `amount` | Total (`quantity × unit_price` at booking) |
| `currency` | e.g. `EUR` |
| `paid_at` | Set on successful capture |
| `payment_status` | PayPal detail: `unpaid` → `paypal_created` → `paypal_captured` / `paypal_cancelled` / `paypal_failed` / `expired` |

**Payment method:** PayPal only — no Stripe, bank transfer, or manual mark-paid.

### Failure handling

| Event | Result |
|-------|--------|
| User closes PayPal | Stay `pending_payment`; offer retry or cancel |
| User cancels in PayPal | `cancelled` |
| PayPal error | `payment_failed` |
| Checkout timeout (~15 min) | `cancelled` + `expired` — slot released |

### Creator dashboard (target)

`creator-dashboard.html?token=...` — **production quantities = `paid` only**:

- Reservations by day, total portions, pickup list, delivery list (name, phone, window, amount, `paid_at`)
- Optional ops panel: `pending_payment` / `payment_failed` (not in production totals)

### Security (V1)

- Frontend: Supabase anon key + PayPal **client ID** only
- **Never** commit PayPal secret or service role — Edge Function secrets only
- **Sandbox first**; production PayPal/live credentials later
- Server computes `amount`; capture promotes to `paid` only after PayPal verify

### Manual in V1

- Publish menu + prices in Supabase
- Open/close cycle
- PayPal Developer sandbox app + Edge secrets
- WhatsApp confirmations from **paid** dashboard list (manual)
- Expire stale pending rows (SQL/cron or manual)

### Not in V1

Refunds, subscriptions, marketplace payouts, creator commissions, multi-vendor splits, Stripe, bank transfer, n8n, WhatsApp API, engine integration, post-pay cancel.

### Implementation files (after approval)

| File | Action |
|------|--------|
| `supabase/schema.sql` | Tables, RLS, RPCs |
| `supabase/seed.sql` | Sakina week + prices |
| `supabase/functions/paypal-create-order` | Edge |
| `supabase/functions/paypal-capture-order` | Edge |
| `js/supabase-config.example.js` | Anon config template |
| `js/paypal-config.example.js` | Client ID template |
| `weekly-menu.html` | Reserve → PayPal → confirm |
| `creator-dashboard.html` | Paid-only production view |
| `README.md` | Sandbox ops |

**Do not implement** until plan is approved.

## WhatsApp (demo placeholder)

- **`whatsapp: "393000000000"`** in `client.config.js` is a **demo placeholder only**.
- It is **not** Sakina Kitchen’s production WhatsApp number.
- Replace with real digits (country code, no `+`) before client-facing delivery.

## Not implemented yet

| Item | Status |
|------|--------|
| Backend / APIs | **No** (Supabase V1 **planned**, not built) |
| Payments / checkout | **Simulated PayPal only** on `weekly-menu.html` — V1 real PayPal + Supabase pending |
| Real reservation or portion limits | **No** today — V1: **paid-only** remaining counts |
| Asset wiring (`assets/`) | **No** — `.gitkeep` scaffold only |
| Preset merge from `presets/` | **No** — self-contained config |
| Engine or `index.html` changes | **None** for this bundle |

## Assets

`assets/` is scaffold only (`.gitkeep`). Logos and food photography can be added later per `PROJECT_MAP.md` asset isolation rules; the engine does not load them yet.

## Notes

- `clientId` must stay `food-creator-demo` (matches folder slug and `?client=` param).
- Stable factory reference commit for this bundle: **`f8d8875`** (parent docs); bundle added after Prospecting Factory spec.
- Pattern: same Phase 0 contract as other vertical demos; **new** `industry: "food_creator"` metadata until a preset file exists.
- **First bundle** with `modulesCopy` migrated (`2f37c29` engine + this config).
