# ENGINEERING.md

## Language & runtime

- TypeScript across all packages (`cli`, `server`, `extension`, `engine`). Shared types (business data shape, config schema, API request/response shapes) live in `engine` and get imported by the others — this is what keeps the extension and server from silently drifting out of sync on payload shapes.
- Node.js LTS. No framework-of-the-week — Express or Fastify for the server, plain `fetch` where possible, vanilla DOM APIs in the content script (no React needed for a content script this small).

## Error handling philosophy

- **CLI: fail loud, fail early.** Every key gets a live validation call at setup time. A bad key should stop the wizard with a clear message, never get silently written to config and surface as a mystery failure three days later mid-client-demo.
- **Server: fail soft, retry, log.** External calls (Places, LLM, Supabase) get wrapped in retry-with-backoff (3 attempts, exponential). If all retries fail, return a clear error to the caller — never a generic 500 with no context. The extension and CLI both need to be able to show the user *why* something failed, not just *that* it failed.
- **Idempotency on generation.** Reuse the lesson from the Dhanush Hospital duplicate-close bug: a lazy check-on-read pattern without a guard will double-generate or double-charge under retry/race conditions. Every `/generate` and `/publish` call takes an idempotency key (the `place_id` is a natural one for generation; a UUID per billing action for publish/charge) and the server checks for an existing in-progress or completed record before starting new work — not after.

## Security

- No secret ever logged. Structured logging (e.g. `pino`) with an explicit redact list covering every config key name, checked in code review, not just convention.
- The local server binds to `localhost` only, never `0.0.0.0` — this is a single-user local tool, not a service meant to be reachable from the network.
- Validate every payload the extension sends to the server (a compromised or buggy extension shouldn't be able to send arbitrary data straight into an LLM prompt or a Supabase write) — use `zod` or similar schema validation at every route boundary.
- LLM output never gets rendered as raw HTML into a site — see `DESIGN.md`, the engine section. This is both a security boundary (prompt injection via a business's own listing data shouldn't be able to inject markup) and a quality boundary (keeps output visually consistent).

## Reliability

- Timeout budgets: Places API calls capped at 5s, LLM calls at 20s, with the server returning a clear "still generating" status to the extension rather than hanging the UI indefinitely.
- Every external API call site has a single retry wrapper (don't hand-roll retry logic per call site — one shared utility, used everywhere, so a policy change is a one-line diff).
- Health check (`GET /health`) is checked by both CLI and extension before any real work starts, so failures surface as "server's not running" rather than a confusing downstream error.

## Testing

- Not full TDD for a small internal tool, but **every phase gate requires the critical path under test** before it's considered met — per `AGENT.md`'s phase table, "the gate is a real client outcome," but the code path that produced that outcome needs a repeatable test before moving to the next phase, so a later change can't silently break it.
- `vitest` for unit tests (Places response parsing, template token substitution, idempotency guard logic).
- One smoke test per server route confirming it responds correctly to a valid payload and rejects an invalid one.
- No requirement for extension UI tests at this scale — manual verification is fine there, the risk surface is small and changes infrequently.

## Code style

- ESLint + Prettier, default configs with minimal overrides — don't spend time tuning lint rules, spend it on the product.
- Prefer explicit over clever. A junior contributor (or future open-source contributor) should be able to read `generate.ts` top to bottom and understand the flow without needing tribal knowledge.
- Minimal dependencies. Before adding a package, ask whether 20 lines of vanilla code does the same job — matches the existing preference for vanilla HTML/CSS over heavy frameworks, applied here to backend deps too. Every dependency is something a future open-source user also has to trust and install.

## Definition of done (per module)

A module is done when: it has a passing smoke test on its critical path, it has zero hardcoded secrets or Lampitex-specific values, its config surface is documented in `DESIGN.md`, and it's been exercised against one real business end-to-end — not just mock data.
