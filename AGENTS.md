# AGENTS.md - Session Instructions

Read this file first on every session. It is the contract for all agent work in this repo.

## On Every Session Start

1. **Read this file.** Then follow the steps below.
2. **Scan the codebase for changes.** Check these areas against the last documented state:
   - `mobile/app/` - screens and routes (count, new/deleted files)
   - `mobile/components/`, `mobile/stores/`, `mobile/hooks/`, `mobile/lib/`
   - `opendesign/` - `design-systems/`, `mockups/`, `manifest.json`
   - `supabase/migrations/`, `backend/`
3. **Read `progress.md` and `future.md`.** These are the canonical docs.
4. **Update `progress.md` and `future.md` to match reality.** Always:
   - Mark done items with dates
   - Move new gaps into `future.md`
   - Fix stale claims (mockup counts, screen lists, file counts)
   - Docs must never drift from disk. If disk and docs disagree, disk wins; fix the docs.
5. **When finishing work, update `progress.md`/`future.md` before reporting done.** Never report done with stale docs.

## Ground Rules

- Do NOT edit the historical docs: `PROJECT_STATUS.md`, `STATUS_COMPACT.md`, `IMPLEMENTATION_ROADMAP.md`, `MISSING_SCREENS.md`, `CODE_ONLY_SCREENS.md`. They are kept for history. `progress.md` + `future.md` are the canonical pair.
- No em dashes in any docs or output; use hyphens.
- Plain factual tone; no promotional language.
- Design system: `opendesign/design-systems/vibet-product/` (tokens, UI kit, brand docs).
- Preview server: `localhost:8289/opendesign` (run-opendesign).
- Verification: `npx tsc --noEmit` from `mobile/` must stay clean. No lint script yet (future.md P1 item).
- Known issues are tracked in `progress.md`; do not silently fix them - update progress.md when they land.

## Finish Protocol

1. Update `progress.md` (what's done, with dates).
2. Update `future.md` (move done items to done status, add any new gaps found).
3. Only then report done.