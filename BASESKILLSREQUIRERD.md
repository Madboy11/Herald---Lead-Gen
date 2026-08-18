# BASESKILLSREQUIRERD.md

Tooling and skills that materially improve quality on this project — not a generic "nice to have" list, each entry maps to a specific risk or gap in the build.

## Runtime dependencies (per package)

**`packages/cli`**
- `prompts` or `inquirer` — interactive setup wizard
- `zod` — validate config shape before writing to disk

**`packages/server`**
- `express` or `fastify` — pick one, don't evaluate both, this is a solved choice at this scale
- `zod` — request/response validation at every route (see `ENGINEERING.md`)
- `pino` — structured logging with redaction support for secrets
- `@supabase/supabase-js` — storage client
- `@googlemaps/google-maps-services-js` (or direct `fetch` against Places API — the official client saves you hand-rolling request signing/params)
- an LLM SDK matching whichever provider is configured (`@anthropic-ai/sdk` if using Claude)

**`packages/extension`**
- No framework needed for a Manifest V3 content script + popup this small — vanilla DOM + `esbuild` for bundling is enough. Reaching for React/Vue here is very likely over-engineering for the scope.
- `esbuild` or `vite` (extension mode) — bundling only, not a UI framework

**`packages/engine`**
- No new runtime deps beyond what's already in COLLECTIVE's token-rendering approach — this package should be able to reuse that logic directly rather than reinventing template rendering.

**Billing (Phase 4+)**
- `razorpay` (official Node SDK) — Payment Links first, Subscriptions later

## Dev tooling

- TypeScript, `tsx` (run TS directly without a separate build step during development)
- ESLint + Prettier, default configs
- `vitest` — unit + smoke tests
- `git-secrets` or `trufflehog` — pre-push secrets scan, run manually before every push until it's automated (see `GITVERSIONCONTROLRULE.md`)

## Claude skills relevant to this build (already in your catalog)

- **`frontend-design`** — use this when building the extension popup UI and any internal review/dashboard screen. It covers the design-token and styling constraints that keep ad-hoc UI from looking like a default template, which matters even for an internal tool if it's going to be the thing you demo to close clients.
- **`skill-creator`** — once the phase methodology and gate criteria in `AGENT.md` stabilize, worth turning into a reusable skill of its own, since it's the same sequential-module pattern you've now used across the AR nav rebuild, Kronos Bot, and this project. Formalizing it once means you stop re-explaining it per project.

## Explicitly not needed for this project

- No `docx`/`pptx`/`xlsx` skill — no document deliverables in this build.
- No dedicated design-system audit tooling (`design:design-system` etc.) — that plugin family is for teams maintaining a shared component library across many products; overkill for a single internal tool with one small extension UI.
- No heavyweight state management (Redux, Zustand) anywhere in this stack — server state lives in Supabase, extension state is minimal enough for local component state.

## Gap check before Phase 2 (extension work starts)

Confirm you actually have, before writing extension code:
1. A Chrome Web Store developer account is **not** required for local/unpacked-extension development — don't block on this.
2. A test Google Cloud project with Places API enabled and billing attached (Places API requires a billing-enabled project even within the free monthly credit).
3. A Razorpay test-mode account, even though billing is Phase 4 — worth having the sandbox ready early so Phase 4 isn't blocked on account approval time.
