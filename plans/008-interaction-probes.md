# Plan 008: Resolve the three interaction probes (kanban cancel, grouped collapse, editor casts)

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat a0ceb6a..HEAD -- templates/kanban-board.tsx templates/table-grouped.tsx templates/editor.tsx templates/ai-chat-landing.tsx`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P2
- **Effort**: M (three S probes + fixes; editor casts are the long pole)
- **Risk**: MED (each fix changes visible behavior — that is the point)
- **Depends on**: plans/002-test-baseline.md
- **Category**: bug
- **Planned at**: commit `a0ceb6a`

## Why this matters

Three MED-confidence and two LOW-confidence findings share one shape:
behavior the static gates cannot see, each needing a render-level probe
before the fix. A touch-cancelled kanban drag sticks the ghost slot and
`userSelect = none` until the next pointerup. Every filter keystroke in
the grouped table snaps all groups back open, discarding deliberate
collapses. The editor's block renderer `as`-casts its way past the exact
compiler errors that would list the real cases. The ai-chat composer
focuses on a 50ms uncleared timer. Each is small; together they are the
highest-visibility interaction debt in the template set. Probe first,
then fix only what the probe confirms.

## Current state

Probe A — kanban pointercancel (`templates/kanban-board.tsx`):
- `:598-606` — `teardown` removes `pointermove`/`pointerup` only; no
  `pointercancel` listener; `teardownRef.current = null` runs on `onUp`
  or unmount (`:624`).
- `:612-622` — `userSelect = none` guard keyed on `isDragging`; cleanup
  restores it — but only when `isDragging` flips, which a cancel without
  `pointerup` never does.
- `:569-588` — `onMove` sets drag state; `moveItem` fires an uncancellable
  `requestAnimationFrame` focus restore (confirm the rAF site during the
  probe — the audit asserts it, re-verify the line).

Probe B — grouped collapse (`templates/table-grouped.tsx:790-796`):
- `:790` — `groupKeys` derived from the memoized `grouped` map.
- `:794-796` — `useEffect(() => { setExpandedGroups(new Set(grouped.keys())); }, [grouped])`
  with the comment "Expand every group whenever the grouping itself
  changes". `grouped` is a fresh identity on every filter/groupBy change,
  so every keystroke replaces deliberate collapses with all-open.
- `:798-802` — `toggleGroup` merges correctly (the fix idiom lives five
  lines below the bug).

Probe C — editor casts (`templates/editor.tsx`):
- `:526` — `(props.items as Transaction[]) || []`
- `:553` — `(props.cards as Array<{title; description}>) || []`
- `:519` — button branch casts `variant`/`size` unions with `||` defaults
  that pass through invalid strings.
- `:653-655,683-685` — `BLOCK_META[type].label` / `.icon` indexed
  unchecked (confirm `type`'s provenance during the probe — if it derives
  from `Object.keys(BLOCK_META)` at `:681` it is closed; the risk is
  caller-supplied block props, not the add-block path).

Probe D — composer timer (`templates/ai-chat-landing.tsx:459-462`):
- `setTimeout(() => composerInputRef.current?.focus(), 50)` with no
  handle, inside `onOpenChange`. Unmount within 50ms leaves a dangling
  timer; a user who moved focus elsewhere gets yanked back.
- Trigger factory `:237-243` — `item.auxiliaryData as TAux | undefined`
  and `item as SearchableItem<TAux>` cross the mention/command aux shapes
  silently (`:247-263` mention uses `aux?.role`, command uses
  `aux?.description` — confirm the command site during the probe).

Repo conventions: `bun test` suites from plan 002 pin pure logic
(`commitDrag`/`computeTarget` slot math, grouping buckets) — probes reuse
those harnesses; render-level confirmation is a throwaway script or a
narrow interaction check, not a committed browser suite.

## Commands you will need

| Purpose   | Command                        | Expected on success              |
|-----------|--------------------------------|----------------------------------|
| Tests     | `bun test templates/ shared/` | all pass                         |
| Typecheck | `bun check`                    | exit 0, no errors                |
| Lint      | `bun run lint`                 | exit 0, no diagnostics           |
| Gates     | `bun run audit`                | `kit checks PASS`, exit 0        |

## Scope

**In scope**: the four template files above; regression cases in plan
002's suites. The trigger-factory typing (`:215-244`) is in scope ONLY if
the probe confirms a crossed-aux silent-undefined render.

**Out of scope**: kanban visual redesign; grouping data model; editor
block schema (narrow at the boundary, do not redesign block props);
composer behavior beyond the timer; `scripts/check.ts`.

## Git workflow

- Branch: `advisor/008-interaction-probes`
- Commit per probe (probe + fix + cases as one unit each); message style
  matches `git log --oneline` (imperative).
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Run plan 002 first

Probes reuse the `commitDrag`/`computeTarget` and grouping-bucket
harnesses. If plan 002 is not DONE, STOP.

### Step 2: Probe A — cancel the drag

Dispatch (or simulate) `pointercancel` mid-drag and observe: does the
ghost slot persist, does `userSelect` stay `none`, do listeners survive
to unmount? If the probe shows clean teardown (a cancel path the audit
missed), record NEGATIVE and skip the fix — do not fix unconfirmed harm.
If confirmed: register `pointercancel` alongside `pointerup` into the
same teardown-and-clear path, and cancel the pending focus rAF on
unmount. Normal up-flow behavior must be unchanged.

**Verify**: cancel-then-no-pointerup leaves no ghost, no `userSelect`
lock, no listeners (test or narrow script output).

### Step 3: Probe B — collapse, then filter

Collapse a group, type one filter character, observe: do all groups snap
open? If collapse survives (effect keyed narrower than the audit claims),
record NEGATIVE and skip. If confirmed: merge instead of replace — keep
prior expanded keys, add newly-appearing keys defaulted open, drop keys
that no longer exist. The `toggleGroup` merge at `:798-802` is the idiom.

**Verify**: collapse-then-filter preserves the collapse (case); new
groups still default open; `bun run audit` green.

### Step 4: Probe C — feed the casts bad props

Render the features/cards branches with wrong-shaped props (object
instead of array, unknown variant string, extra block key) and observe:
crash, invalid-propagation, or loud failure? If every path already fails
loudly at the boundary, record NEGATIVE and skip. If confirmed: narrow
each cast at the branch head (`Array.isArray` / union membership /
`BLOCK_META` key check) with fall-back-or-throw. Invalid inputs must
error visibly instead of crashing deeper; valid inputs render identically.

**Verify**: malformed props fail loudly at the boundary (cases);
`bun check` passes with fewer `as` casts than before
(`rg -c " as " templates/editor.tsx` decreases).

### Step 5: Probe D — timer + trigger shapes

Unmount within the 50ms window / move focus elsewhere before it fires:
dangling timer or focus steal? If unconfirmed, record NEGATIVE and skip.
If confirmed: store the handle, clear on unmount, only refocus when the
composer still expects it. For the factory: construct a crossed-aux item
only if the types allow it — if they do, specialize `makeTrigger` per
aux shape (or pass bound `getDescription`/`toToken` lambdas) so the
crossing fails typecheck; if the types already prevent it, record
NEGATIVE.

**Verify**: probes recorded per-sub-probe; fixes only where confirmed.

### Step 6: Full gates

`bun test`, `bun check`, `bun run lint`, `bun run fmt:check`,
`bun run audit` → all green.

## Test plan

Plan 002's harnesses plus: cancel-drag teardown case; collapse-survives-
filter case; malformed-block-props loud-failure cases. Every NEGATIVE
probe gets a one-line comment in the suite saying what was checked and
why no fix landed (so the next audit does not re-probe blind).

## Done criteria

Machine-checkable. ALL must hold:

- [ ] Each of the four probes has a recorded verdict (FIXED with cases, or NEGATIVE with the reason)
- [ ] No fix landed for an unconfirmed probe
- [ ] `rg -c " as " templates/editor.tsx` is ≤ its plan-time count (strictly less if Probe C fixed)
- [ ] `bun test`, `bun check`, `bun run lint`, `bun run fmt:check`, `bun run audit` all exit 0
- [ ] No files outside the in-scope list are modified (`git status`)
- [ ] `plans/README.md` status row updated

## STOP conditions

Stop and report back (do not improvise) if:

- Plan 002 is not DONE.
- A probe needs a committed browser harness (probes are throwaway scripts
  or narrow checks — if it needs Playwright committed, scope-cut to the
  pure-logic half and report the remainder).
- A fix requires touching shared modules or the package exports.
- The trigger factory's types already prevent crossing (good — record
  NEGATIVE, do not "improve" working types).

## Maintenance notes

- NEGATIVE verdicts are load-bearing documentation, not skipped work —
  keep the probe comments.
- Any new `as` cast in `editor.tsx` needs a boundary check beside it —
  reviewer: `rg " as " templates/editor.tsx` on every editor PR.
- Follow-up explicitly deferred: rendered-tree interaction suite stays
  manual until a browser harness exists (plan 002 notes this).
