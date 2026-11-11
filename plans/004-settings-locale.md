# Plan 004: Collapse the duplicated settings locale machine

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat a0ceb6a..HEAD -- templates/settings-sidebar.tsx templates/settings-dialog.tsx shared/settings-data.ts shared/settings-rows.tsx`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P2
- **Effort**: M
- **Risk**: MED
- **Depends on**: plans/002-test-baseline.md
- **Category**: tech-debt
- **Planned at**: commit `a0ceb6a`

## Why this matters

Two reference templates own the same locale machine independently.
`settings-sidebar.tsx:117-119` and `settings-dialog.tsx:131-133` each
hold `language`/`currency`/`timezone` state with identical defaults, and
the currency/timezone picker blocks are byte-comparable
(`sidebar:390-426` vs `dialog:482-514`: same `CURRENCIES.find` /
`TIMEZONES.find` lookups, same `ExpandableRow` props, same large `Select`
wiring). Both files are 25-28 KB against a small-template median of
~8-10 KB, and `settings-dialog.tsx:71-74` already notes the shared rows
module is at its size limit. A picker or default change needs two
identical edits today, and the fork history in `AGENTS.md:82-98` proves
the second edit gets missed. This is the highest-churn duplication in the
template set.

## Current state

- State (identical defaults, different edit handlers):
  - `templates/settings-sidebar.tsx:117-119` —
    `useState("en-CA")` / `useState("CAD")` / `useState("ET")`,
    with `setExpandedRow("currency")`-style inline handlers.
  - `templates/settings-dialog.tsx:131-133` — same three defaults, with
    `handleEdit("currency")` / `handleCancel` / `handleSave` indirection.
- Picker blocks (same lookups, same options, same props):
  - Sidebar `389-426`, dialog `482-514` — `Preferred currency` and
    `Time zone` `ExpandableRow`s, both ending `hasDivider={false}`.
- Data comes from `shared/settings-data.ts` (`CURRENCIES`, `TIMEZONES`,
  imported by both templates); rows render through
  `shared/settings-rows.tsx` (`ExpandableRow`, `InfoRowItem`).
- `AGENTS.md:84-98` rules the consolidation: a settings row is edited in
  `shared/`, `InfoRow.actionKind` is the one destination/action mechanism,
  do not reinstate `actionHref`. This plan extends that direction to the
  locale state — it does not revisit those rulings.
- Repo conventions: one tool per job; `.tsx` exports components only;
  tests are the new `bun test` suites from plan 002 (locale defaults and
  lookup fallbacks get characterization cases there first).

## Commands you will need

| Purpose   | Command                        | Expected on success              |
|-----------|--------------------------------|----------------------------------|
| Tests     | `bun test shared/ templates/` | all pass, locale cases included  |
| Typecheck | `bun check`                    | exit 0, no errors                |
| Lint      | `bun run lint`                 | exit 0, no diagnostics           |
| Format    | `bun run fmt:check`            | all formatted                    |
| Gates     | `bun run audit`                | `kit checks PASS`, exit 0        |
| Render    | `bun check && vite build`      | clean build                      |

## Scope

**In scope**: one new shared module for locale state + section
(prefer `shared/settings-locale.tsx` beside `settings-rows.tsx`, unless
the size-limit comment at `settings-dialog.tsx:71-74` forces a new file —
read it first), plus call-site edits in the two templates that replace
their local blocks with it.

**Out of scope**: `InfoRow` / `actionKind` / `actionHref` (settled —
`AGENTS.md:92-98`); the `href` shim and `hasDivider` default (plan 012);
any other settings section (devices, tiles, legal name); visual redesign.

## Git workflow

- Branch: `advisor/004-settings-locale`
- Commit per step; message style matches `git log --oneline`
  (imperative, e.g. `Extract shared locale section for settings templates`).
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Run plan 002 first, pin current behavior

Locale defaults (`en-CA`/`CAD`/`ET`) and the `CURRENCIES.find(...) ??`
fallback get characterization cases in plan 002's suites before this plan
changes anything. If plan 002 is not DONE, STOP.

### Step 2: Extract the shared locale section

- Create the shared module exporting a `useLocaleSettings()` hook (the
  three state atoms + setters) and a locale section component rendering
  the currency + timezone `ExpandableRow`s with the large `Select`
  pickers, parameterized on the expand/collapse wiring the two templates
  differ on (inline `setExpandedRow` vs `handleEdit`/`handleCancel`/
  `handleSave`).
- Keep `CURRENCIES`/`TIMEZONES` imports in `shared/settings-data.ts`
  (no data move — state and presentation move, data stays).
- Respect the size-limit note at `settings-dialog.tsx:71-74`: if the
  shared rows module must not grow, the new file stands alone.

**Verify**: `bun check` → exit 0. Neither template imports the new module
yet, so rendering is unchanged.

### Step 3: Migrate both templates, keep shells

- Replace `settings-sidebar.tsx:117-119` + `389-426` and
  `settings-dialog.tsx:131-133` + `482-514` with the shared hook +
  section. Per-template chrome (sidebar nav vs dialog tabs) stays.
- Net line delta must be negative in both templates.

**Verify**: `bun test` → locale cases pass against the shared module.
`bun run audit` → `kit checks PASS` (XLE headers name no removed
component — update the header with the file if the import list changed,
never the header alone).

### Step 4: Visual check and full gates

Render both pages (showcase `vite build` succeeds; spot-check the two
routes) — the pickers must read identically. Then `bun run lint`,
`bun run fmt:check`, `bun check`, `bun run audit` → all green.

## Test plan

Plan 002 pins defaults and lookup fallbacks; this plan adds: shared hook
returns the three defaults; section renders both pickers; selecting a
currency/timezone propagates through both templates' wiring. No mocks —
the real `CURRENCIES`/`TIMEZONES` data.

## Done criteria

Machine-checkable. ALL must hold:

- [ ] One locale state machine exists; both templates consume it
- [ ] Both templates are shorter (negative line delta each)
- [ ] `bun test`, `bun check`, `bun run lint`, `bun run fmt:check`, `bun run audit` all exit 0
- [ ] No files outside the in-scope list are modified (`git status`)
- [ ] `plans/README.md` status row updated

## STOP conditions

Stop and report back (do not improvise) if:

- Plan 002 is not DONE.
- The two templates' locale behaviors differ in a way Step-2
  parameterization cannot express without template-specific branches
  (report the divergence; do not fork the shared module per template).
- The size-limit comment forces a shape this plan's scope cannot hold.
- Visual check shows any picker difference between the two pages.

## Maintenance notes

- Future locale additions (a fourth atom, a new picker) go in the shared
  module once — reviewer: reject template-local locale state on sight.
- The remaining template-local settings sections (devices, tiles) are the
  same shape; a follow-up may extract them the same way, but that is not
  this plan.
- `hasDivider` default vs canonical `false` is plan 012, not this plan —
  preserve both call sites' explicit `hasDivider={false}` as-is.
