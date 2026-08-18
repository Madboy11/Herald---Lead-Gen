# DESIGN.md — System Architecture

## Overview

```
┌─────────────────┐
│  CLI setup       │  one-time: prompts for API keys, writes config
│  wizard          │
└────────┬─────────┘
         │ writes
         ▼
┌─────────────────┐
│  ~/.herald/      │  local config, never in git
│  config.json     │
└────────┬─────────┘
         │ read on boot
         ▼
┌─────────────────┐        ┌──────────────────────┐
│  Browser         │──────▶│  Local server          │
│  extension       │  REST │  (localhost, always-on)│
│  (Manifest V3)   │       └──────────┬─────────────┘
└─────────────────┘                   │
                        ┌──────────────┼──────────────┐
                        ▼              ▼               ▼
                  ┌───────────┐  ┌───────────┐  ┌────────────┐
                  │ Places API│  │  LLM API  │  │  Supabase  │
                  │ (discovery)│  │ (copy gen)│  │ (storage)  │
                  └───────────┘  └───────────┘  └────────────┘
```

Client-facing loop after a site exists: live link (view-only, no login) + a WhatsApp number for change requests, billed via Razorpay Payment Links.

## Components

### 1. CLI (`packages/cli`)
- Node.js, `prompts` or `inquirer` for the interactive wizard.
- Responsibilities: first-run key collection, key validation (a live test call per key before saving), writing/updating `~/.herald/config.json`, starting/stopping the local server as a background process.
- Never touches business logic — it's an installer/launcher only.

### 2. Local server (`packages/server`)
- Express or Fastify, TypeScript, runs on a fixed local port (default `4177`, configurable).
- Routes (v1):
  - `POST /discover` — body: lat/lng + radius → calls Places API, filters for `website` field absent, returns candidate list.
  - `POST /generate` — body: a Places `place_id` → fetches place details, calls LLM for copy, renders through the template engine, returns a preview payload + writes a draft row to Supabase.
  - `POST /publish` — body: draft id → finalizes the site, marks it live.
  - `GET /clients` — list of published sites with status.
  - `POST /clients/:id/change-request` — intake for a WhatsApp-forwarded change, queues a regeneration of the affected section only (not a full rebuild).
  - `GET /health` — used by the CLI and extension to confirm the server is up before making other calls.
- Stateless request handling; all persistent state lives in Supabase, not in server memory, so the server can restart without losing in-flight client data.

### 3. Browser extension (`packages/extension`)
- Manifest V3. Content script detects a Google Maps business page and injects a "Generate site" action.
- Content script does **not** read the page DOM for business data — it reads only the `place_id` visible in the page URL/state, passes that to the background service worker, which calls the local server's `/discover` or `/generate` with that id. The Places API is the data source, not the page.
- Background service worker owns all `fetch()` calls to `localhost:4177` — content scripts can't reach localhost directly under MV3 CSP.
- `manifest.json` needs `host_permissions` for `http://localhost:4177/*` explicitly, or requests fail silently.

### 4. Generation engine (`packages/engine`)
- This is the open-core piece — the part that gets published as-is with zero Lampitex-specific data.
- Input: normalized business data (name, category, hours, photos, review snippet count — never raw review text, see `ENGINEERING.md` on copyright/ToS for reviews).
- Output: a rendered static site using the same token-driven template pattern as COLLECTIVE (`brand_mode`-style token swap — colors, fonts, logo, copy slots — rather than one-off page generation per client).
- LLM call is a single structured-output request: given business data, return JSON matching a fixed schema (headline, about paragraph, service list, CTA text). Never let the LLM emit raw HTML — the template owns markup, the LLM only fills content slots. This keeps output consistent and keeps a bad LLM response from producing broken pages.

### 5. Storage (Supabase / Postgres)
Minimal schema for v1:
- `businesses` — place_id, name, category, discovered_at, status (new / generated / published / declined)
- `sites` — business_id (FK), draft_json, published_url, published_at, brand_tokens
- `clients` — business_id (FK), whatsapp_number, billing_status, subscription_started_at
- `change_requests` — client_id (FK), raw_text, status (open / applied), created_at

### 6. Billing
- Phase 4: Razorpay Payment Links generated per client, sent manually over WhatsApp.
- Phase 4+: Razorpay Subscriptions once recurring volume justifies the integration overhead — this is a deliberate later gate, not a v1 requirement.

## Config schema (`~/.herald/config.json`)

```json
{
  "placesApiKey": "",
  "llmApiKey": "",
  "llmProvider": "anthropic",
  "supabaseUrl": "",
  "supabaseKey": "",
  "razorpayKeyId": "",
  "razorpayKeySecret": "",
  "serverPort": 4177
}
```

All fields required except Razorpay keys (not needed until Phase 4). CLI validates presence and live-tests each key on setup.

## Repo layout

```
herald/
├── AGENT.md
├── DESIGN.md
├── ENGINEERING.md
├── GITVERSIONCONTROLRULE.md
├── BASESKILLSREQUIRERD.md
├── TASKS.md
├── packages/
│   ├── cli/
│   ├── server/
│   ├── extension/
│   └── engine/          ← open-core, zero Lampitex-specific code
├── lampitex.config.example.json   ← template, no real keys, safe to commit
└── .gitignore
```

Monorepo with npm/pnpm workspaces. Keeping `engine/` fully decoupled from `server/` (server imports engine as a package, never the reverse) is what makes the eventual open-source split painless — see `GITVERSIONCONTROLRULE.md`.
