# Plan 012: Finish the settings-row consolidation the typed actionKind started

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat a0ceb6a..HEAD -- shared/settings-rows.tsx shared/settings-data.ts templates/settings-sidebar.tsx templates/settings-dialog.tsx .agents/skills/astryx-dracula/references/semantics.md`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P3
- **Effort**: S (spike + flip); M if callers need rewriting
- **Risk**: MED (default flip touches every settings render)
- **Depends on**: plans/004-settings-locale.md (land that first — the
  locale section moves in 004; this plan must not fight it)
- **Category**: direction (consolidation with a design decision)
- **Planned at**: commit `a0ceb6a`

## Why this matters

The typed `actionKind: 'action' | 'destination'` mechanism (`AGENTS.md`
rules) was the one-mechanism fix for link-vs-button drift — but two
contradictions survive beside it. The rows module defaults
`hasDivider` to `true` while the canonical panels pass
`hasDivider={false}` on every row (semantics exemplar; `settings-dialog`
rows ending `:406,413`; sidebar equivalents), so the default contradicts
canonical usage and the next divider fix lands in one template again.
And the row-level `href` shim survives as accepted-but-unread beside
`actionKind` + `InfoRow.href`, keeping a second destination channel the
typed mechanism was meant to replace. Product value: two settings
surfaces that cannot drift — one default, one channel, enforced by the
existing divider/link gates extended to the chosen shape.

## Current state

- `AGENTS.md` settings-rows section (read live — the audit quotes
  `:82-98`): rows edited in `shared/`, `InfoRow.actionKind` is the one
  mechanism, do-not-reinstate-`actionHref` warning, excess-property
  literal explanation, `href`-shim + `hasDivider`-default notes at
  `:89-91`.
- Default vs canonical: rows module defaults `hasDivider=true`;
  canonical four-group panels pass `hasDivider={false}` on every row
  (`references/semantics.md:137-138` exemplar; dialog `:406,413`,
  `:482-514` locale rows; sidebar `:389-426` equivalents).
- Shim: row-level `href` accepted-but-unread (callsite compatibility),
  distinct from `InfoRow.href` on the data side.
- Gates that must extend to the chosen shape: divider-density
  (`check.ts` link/divider section) and the link action/destination
  gate with `ACTION_LINK_ALLOW` (currently empty by result, `:1144-1219`).
- Plan 010 annotates all four — this plan decides two of them; if 010
  landed, its annotations are the starting text to update, not duplicate.

## Commands you will need

| Purpose   | Command                  | Expected on success           |
|-----------|--------------------------|-------------------------------|
| Tests     | `bun test`               | all pass                      |
| Typecheck | `bun check`              | exit 0                        |
| Gates     | `bun run audit`          | `kit checks PASS`             |
| Build     | `bun check && vite build`| clean; eyeball both pages     |

## Scope

**In scope**: `shared/settings-rows.tsx` (default + shim),
`shared/settings-data.ts` (`InfoRow` interface if the shim type moves),
both templates' row call sites (explicitness edits only), gate
extensions to the chosen shape, plan-010 annotation updates for the two
decided items.

**Out of scope**: locale state (plan 004); any other settings section;
`actionKind` mechanics (settled); visual redesign; new settings pages.

## Git workflow

- Branch: `advisor/012-settings-rows-finish`
- Spike commit first (audit + choice), then the flip; message style
  matches `git log --oneline` (imperative).
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Spike — audit every hasDivider call site and the shim's readers

List all `hasDivider` pass sites in both templates and any `href`-on-row
readers repo-wide (`rg -n "hasDivider" templates/ shared/` and
`rg -n "\bhref\b" shared/settings-rows.tsx`). Decision matrix: (a) flip
default to `false` and delete redundant explicit `false`s, or (b) keep
`true` and require explicit `false` at every canonical site with a gate
enforcing it. For the shim: (a) delete it (breaking — grep callers
first), or (b) deprecate-by-type (`/** @deprecated use InfoRow.href +
actionKind */`) and gate new uses. Recommend (a)/(a) unless callers
prove otherwise — the canonical usage is already unanimous `false`.

**Verify**: spike notes committed; choice recorded with caller counts.

### Step 2: Execute the choice

Apply the flip and/or shim removal. Extend the divider gate and the link
gate to the chosen shape so the next deviation fails (e.g. a row with
`hasDivider` omitted where the rule requires explicitness, or a new
row-level `href`). Update the two plan-010 annotations to state the
decision (no longer open).

**Verify**: `bun test`, `bun check`, `bun run audit` green; both settings
pages render identically (eyeball the four groups + locale rows).

## Test plan

Plan 002 suites plus: default-shape case (a row constructed without the
prop renders the decided divider behavior); shim-absence case (row-level
`href` no longer accepted, or deprecation type present). Real modules,
no mocks.

## Done criteria

- [ ] One default, one channel; gates enforce the choice
- [ ] Both templates' row call sites match the decided shape
- [ ] Plan-010 annotations for these two items updated to decided
- [ ] `bun test`, `bun check`, `bun run audit`, build all green
- [ ] Only in-scope files modified; `plans/README.md` updated

## STOP conditions

- Plan 004 not DONE (locale rows mid-move — do not touch the same lines).
- Caller counts make (a)/(a) breaking for real consumers (report, take
  the deprecate path, do not silently break).
- The gates cannot express the choice without restructuring (report which
  gate; do not restructure `check.ts` here — that is plan 011 territory).

## Maintenance notes

- This closes the fork-history loop `AGENTS.md` documents — future
  divider/link fixes touch `shared/` once.
- If a third settings surface appears, it consumes the shared rows +
  locale section as-is; reviewer: reject a third local copy.
