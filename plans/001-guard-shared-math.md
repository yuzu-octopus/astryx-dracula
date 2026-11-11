# Plan 001: Guard shared chart and table math against zero/empty/single-point inputs

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat a0ceb6a..HEAD -- shared/revenue-chart.tsx shared/sparkline.tsx shared/order-desk.tsx 'shared/*.test.*'`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: plans/002-test-baseline.md
- **Category**: bug
- **Planned at**: commit `a0ceb6a`

## Why this matters

Three shared modules that every dashboard-family template composes do
unconditional arithmetic on consumer-controlled inputs. `RevenueChart`
divides by `data.length - 1` and indexes `points[0]` / `points[last]` with
no length guard, so zero points throws and one point renders NaN.
`Sparkline` max mode divides by `max` with no zero guard, so a flat-zero
series emits `height={NaN}`. `OrderDesk` indexes `products[item.imageIndex]`
with no bounds check, so one out-of-range row unmounts the table. All three
are exported package API (`package.json` `./shared/*` specifiers) with
zero behavioral coverage, so any consumer reusing them hits the crash first.

## Current state

- `shared/revenue-chart.tsx` — exported chart with static 15-point callers
  (`templates/table-page-chart.tsx`, `templates/table-page-shoe-store.tsx`):
  - `shared/revenue-chart.tsx:151` — `x: CHART_PAD_LEFT + (i / (data.length - 1)) * CHART_PLOT_W`
  - `shared/revenue-chart.tsx:152` — `y: CHART_BASELINE - (d.revenue / chartMax) * plotH`
  - `shared/revenue-chart.tsx:158` — `areaPath` reads `points[points.length - 1].x` and `points[0].x` unconditionally
  - `shared/revenue-chart.tsx:104-106` — `xTickIndices([])` returns `[last]` = `[-1]`
  - `shared/revenue-chart.tsx:164` — grid ticks divide by `chartMax` with no zero guard
- `shared/sparkline.tsx:70-74` — max mode:
  `const max = Math.max(...data.map((point) => point.value));` then
  `const barHeight = Math.max(3, (point.value / max) * 32);`
  Empty data gives `max = -Infinity`; all-zero gives `max = 0` and `NaN`
  heights. Range mode (lines 40-44) already clamps with
  `Math.max(1, max - min)`; max mode has no equivalent.
- `shared/order-desk.tsx:116` —
  `<ProductSwatch accent={products[item.imageIndex].accent} label={item.product} />`
  Callers pass `imageIndex: 0-5` against 6-entry `PRODUCTS`; one bad row
  throws inside the cell.
- Repo conventions: `.tsx` exports components only, shared data lives in a
  sibling `.ts`; no mocking, test the real implementation; verification is
  `bun run audit`, `bun check`, `bun run fmt:check`, `bun run lint`
  (`biome check`), `bun check && vite build`, and the new `bun test`.

## Commands you will need

| Purpose   | Command                        | Expected on success              |
|-----------|--------------------------------|----------------------------------|
| Tests     | `bun test shared/`             | all pass, including new suites   |
| Typecheck | `bun check`                    | exit 0, no errors                |
| Lint      | `bun run lint`                 | exit 0, no diagnostics           |
| Format    | `bun run fmt:check`            | all formatted                    |
| Gates     | `bun run audit`                | `kit checks PASS`, exit 0        |

## Scope

**In scope**: `shared/revenue-chart.tsx`, `shared/sparkline.tsx`,
`shared/order-desk.tsx`, plus the test files plan 002 creates for them.

**Out of scope**: any template caller (static 15-point fixtures stay as
they are); `shared/metric-card.tsx`; `templates/kanban-board.tsx` (plan 008);
visual restyling of the empty states beyond an honest placeholder.

## Git workflow

- Branch: `advisor/001-guard-shared-math`
- Commit per file or logical unit; message style matches `git log --oneline`
  (imperative, e.g. `Guard RevenueChart against empty and single-point data`).
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Run plan 002 first, confirm the runner exists

`bun test shared/ --dry-run` → lists the suites plan 002 added.
If plan 002 is not DONE, STOP — this plan's verification needs it.

### Step 2: Guard RevenueChart

In `shared/revenue-chart.tsx`:
- Return an early empty state when `data.length === 0` (keep the `Card`
  frame and `CHART_PANEL_STYLE` so layout does not shift; render the caption
  and an honest "No data" `Text`, not an empty svg).
- Handle `length === 1` without dividing by `length - 1` (single centered
  point, no area path, or a documented equivalent — keep the axis honest).
- Guard `chartMax <= 0` before normalizing (treat as no-scale; render the
  empty state or flat baseline).
- `xTickIndices` must never return `[-1]`: empty input returns `[]`.

**Verify**: `bun test shared/revenue-chart` → pass, including 0/1/zero-max
cases. `bun check` → exit 0.

### Step 3: Guard Sparkline max mode

In `shared/sparkline.tsx`:
- Clamp the max-mode divisor the way range mode already does
  (`Math.max(1, ...)` floor at line 44), or render a flat baseline for the
  all-zero case. Empty data renders nothing (not `-Infinity` math).
- Copy the range-mode idiom, not a new one:
  `const range = Math.max(1, max - min);` is the exemplar.

**Verify**: `bun test shared/sparkline` → pass, including empty and all-zero
cases. Visual output for nonzero series is byte-identical.

### Step 4: Guard OrderDesk imageIndex

In `shared/order-desk.tsx`:
- Look up `products[item.imageIndex]` once; fall back to a default accent
  (first product's accent, or a named constant) when missing. The fallback
  only triggers on indexes that crash today.
- Type the boundary in `shared/order-desk.tsx` itself (the file's own
  comments explain why: `accent: SceneHue` on `OrderDeskProduct` at line 59
  is the typed boundary). Do not widen the type to hide the miss.

**Verify**: `bun test shared/order-desk` → pass, including an out-of-range
row case. `bun check` → exit 0.

### Step 5: Full gates

`bun run audit` → `kit checks PASS`. `bun run lint` → no diagnostics.
`bun run fmt:check` → all formatted. `bun check && vite build` → clean.

## Test plan

Suites live where plan 002 puts them; this plan adds the boundary cases:
RevenueChart (empty, single point, `chartMax={0}`, negative max);
Sparkline max mode (empty, all-zero, single value); OrderDesk (index -1,
index === length, valid indexes unchanged). Follow the real-implementation
pattern from plan 002 — no mocks.

## Done criteria

Machine-checkable. ALL must hold:

- [ ] `bun test shared/` exits 0; new boundary cases for all three modules exist and pass
- [ ] `bun run audit` exits 0 with `kit checks PASS`
- [ ] `bun check` exits 0; `bun run lint` exits 0; `bun run fmt:check` exits 0
- [ ] Zero-point RevenueChart renders without throwing; all-zero Sparkline emits no NaN heights
- [ ] No files outside the in-scope list are modified (`git status`)
- [ ] `plans/README.md` status row updated

## STOP conditions

Stop and report back (do not improvise) if:

- The code at "Current state" doesn't match the live files.
- Plan 002 is not DONE (no runner, no suite pattern).
- A guard changes nonzero-series rendering (pixel diff on existing fixtures).
- The fix requires touching a template caller or the package exports map.

## Maintenance notes

- If a caller starts passing dynamic data, these guards are the contract —
  review any change that weakens them.
- `xTickIndices` stride logic is load-bearing for crowded axes; its probes
  in plan 002 pin the current stride behavior — keep them green.
- Follow-up explicitly deferred: `formatMoney` NaN/Infinity handling is
  plan 004; kanban math is plan 008.
