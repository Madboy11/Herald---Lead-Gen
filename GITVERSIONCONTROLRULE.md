# GITVERSIONCONTROLRULE.md

## The one rule that matters most

**Write every commit as if this repo is already public**, because the plan is to open-source it and scrubbing secrets out of git history after the fact is genuinely painful — full history rewrite, force-push, every collaborator re-clones, and a leaked key is still valid until you rotate it regardless of what you scrub. Cheaper to never commit a secret than to remove one later. If you catch a secret in a commit that hasn't been pushed yet: `git reset` and redo it. If it's already pushed: rotate the key immediately, then deal with history separately — rotating is not optional just because you're about to scrub.

## Never commit

- `~/.herald/config.json` or any copy of it inside the repo
- `.env` / `.env.local` / any file with real API keys
- Supabase service-role key (only the anon/public key, if any key at all, should ever be client-visible)
- Real client data — business names, WhatsApp numbers, generated site content for actual clients (this is personal data belonging to your clients, not just a secrets concern)
- `node_modules/`, build output, `.DS_Store`

## `.gitignore` (baseline, add to repo root on first commit)

```
node_modules/
dist/
build/
.env
.env.*
config.json
.herald/
*.log
.DS_Store
coverage/
```

## Branch naming

- `phase-N/short-description` for work tied to a specific phase gate (e.g. `phase-1/places-integration`)
- `fix/short-description` for bug fixes outside the current phase
- `chore/short-description` for tooling, docs, config-only changes
- No long-lived feature branches — phases are the unit of work, keep branches short-lived and merge to `main` when a phase's gate criterion is met, not before.

## Commit messages (Conventional Commits)

```
feat(server): add /discover endpoint with Places API integration
fix(extension): correct host_permissions for localhost fetch
docs(design): update schema for change_requests table
chore(cli): validate keys before writing config
```

Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`. Scope in parentheses matches the package: `cli`, `server`, `extension`, `engine`, `design` (for doc-only changes).

## Tags

- `v0.0.x-phaseN` during internal development (e.g. `v0.0.3-phase1`) — marks a phase gate being met, not a release.
- Standard semver (`v1.0.0`) starts at the first public release, once Phase 5 (OSS readiness) is complete.

## Going public

- Build in a private repo from day one, but — per the rule above — with zero secrets in history. This means flipping the repo to public later is a **visibility toggle, not a history rewrite.**
- Before flipping to public: run a secrets scan (`git-secrets`, `trufflehog`, or GitHub's own secret scanning once public) over the full history as a final check, not as the first line of defense.
- License file goes in at the same commit as the visibility flip — don't leave a repo public without one even briefly, since "no license" defaults to full copyright reserved and confuses anyone trying to use it.
- `lampitex.config.example.json` (dummy values) ships in the repo from the start, so a stranger cloning post-release immediately knows what config they need to supply.

## Pull requests (once there's more than one contributor)

- One PR per phase sub-task, not per phase — keeps review size sane.
- PR description references the `AGENT.md` phase table row it belongs to.
- No PR merges to `main` with a failing build or a TODO that blocks the phase gate.
