# AGENT.md — Project HERALD

> Codename placeholder. "Hermes tells you things, Herald announces businesses to the internet." Rename via a single find-replace across the repo before any public commit if you want something else.

## What this is

An internal Lampitex tool: drop a pin near a cluster of businesses, find the ones without a website, generate one, and manage the client relationship (billing, change requests) from a local-first stack. Built to be run by Lampitex only at first. Open-sourced once it's stable — see `GITVERSIONCONTROLRULE.md` for what that means for how you commit *from day one*, not just at release time.

Full architecture lives in `DESIGN.md`. Code standards live in `ENGINEERING.md`. Git rules live in `GITVERSIONCONTROLRULE.md`. Tooling/dependency list lives in `BASESKILLSREQUIRERD.md`. This file is the entry point — read it first, then jump to whichever companion doc covers the work you're about to do.

## Non-negotiables (read before writing any code)

1. **No Google Maps DOM scraping, ever.** Business discovery goes through the official Places API only. This isn't a style preference — automated extraction from Maps outside the API sits outside Google's terms, and it's also the least reliable part of any pipeline that touches it. If a task description implies scraping a live Maps page, stop and flag it instead of implementing it.
2. **Config-driven, not hardcoded.** Every API key, every Lampitex-specific value (brand tokens, WhatsApp number, pricing) lives in config or a separate non-public overlay — never inline in the open-core engine. This repo is written as if it's already public, because it will be.
3. **No secrets ever touch git history.** Not "removed before release" — never committed in the first place. See `GITVERSIONCONTROLRULE.md`.
4. **Every phase has a gate. Don't start the next one until the current one's gate criterion is met** (see below). This mirrors the module methodology already used on the AR campus nav rebuild — sequential, gated, one thing proven working before the next thing starts.

## Phased build (gate criteria)

| Phase | Scope | Gate — you may not move on until |
|---|---|---|
| **0 — Manual proof** | Hand-build 5 sites for real local businesses, pitch in person | 2 of 5 close as paying clients |
| **1 — Generator core** | Places API → LLM copy fill → template render → static output. CLI + local server only, no extension yet | A real business's data goes in, a deployable site comes out, with zero manual edits needed |
| **2 — Extension** | Manifest V3 extension triggers generation from a Maps business page via the local server | End-to-end: click extension on a real listing → site generated → reviewed → published |
| **3 — Client loop** | Live site view link + WhatsApp change-request intake | A real client requests a change over WhatsApp and it ships without you touching raw code |
| **4 — Billing** | Razorpay Payment Links, manual send | One real client pays through a generated link |
| **5 — OSS readiness** | Config/engine split verified, secrets audit, license chosen, README written | A stranger can `git clone`, drop in their own keys, and generate a site with zero Lampitex-specific code touched |

Do not build billing before the generator reliably produces a site a client would pay for. Do not build the extension before the CLI+server path works end to end by hand. Each phase's proof is "did this close or satisfy a real client," not "does the code run."

## How to work in this repo

- Update `TASKS.md` in the repo root as phases and sub-tasks move — same pattern as other Lampitex projects.
- Before any structural change (new service, new data flow, new external dependency), check `DESIGN.md` first — if the change isn't reflected there, update the doc in the same commit as the code.
- Before committing, check `GITVERSIONCONTROLRULE.md` — specifically the "never commit" list.
- Default to vanilla, minimal dependencies over heavyweight frameworks, per `ENGINEERING.md`. Don't reach for a framework because it's familiar — reach for it because the task needs it.
- If a task is ambiguous, prefer the interpretation that keeps Phase 0–2 scope smaller, not bigger. This is an internal tool being proven with real clients before it's a platform.
