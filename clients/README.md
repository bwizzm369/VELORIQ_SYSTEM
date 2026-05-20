# Client bundles (`clients/<clientId>/`)

Each folder holds one **`client.config.js`** that assigns `window.CLIENT_CONFIG` using the same Phase 0 contract as the root file.

## Preview another client

Open the shell with a query parameter:

- From repo root as doc root: `http://localhost:<port>/index.html?client=<clientId>`
- Example template path: `?client=veloriq-template` → loads `clients/veloriq-template/client.config.js`

If that script fails to load, the engine falls back to the root `client.config.js` (see `PROJECT_MAP.md`, Step 3).

## Default localhost

No query parameter uses **`client.config.js` at the repository root** — keep that file aligned with your primary dev demo unless you intentionally diverge.
