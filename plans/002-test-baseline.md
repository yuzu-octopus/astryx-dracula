# Plan 002: Establish the unit-test baseline

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat a0ceb6a..HEAD -- package.json bunfig.toml tsconfig.json 'shared/*.test.*' 'templates/*.test.*'`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P1
- **Effort**: M
- **Risk**: LOW
- **Depends on**: none — this plan unblocks plans 001, 004, 006, 008
- **Category**: tests
- **Planned at**: commit `a0ceb6a`

## Why this matters

The repo has gates but no tests: `package.json` defines `audit`,
`theme:check`, `icons:check`, `entry:check`, `build`, `lint`, `fmt:check`
and no `test` script; a repo-wide search finds no `*.test.*`, no
`*.spec.*`, no `__tests__`, no `bun:test`/`vitest`/`playwright` imports.
Static gates walk source text (imports, hexes, XLE names, token fallbacks)
and assert freshness — none of them executes runtime math or interaction.
Every correctness fix in this batch (chart guards, money, messaging
fallback, drag/commit math, grouping) is unverifiable by command until a
runner exists. The playbook's unblock-others-first rule makes this the
first plan to land.

## Current state

- `package.json:102-117` scripts: `audit` is
  `bun run fonts:sync && bun scripts/check.ts`; no `test` script anywhere.
  `prepublishOnly` runs nine steps ending in `react-doctor --score` — the
  new `test` step joins that chain, not replaces anything.
- `tsconfig.json:12` — `"include": ["**/*.ts", "**/*.tsx"]` with no
  `exclude`; test files under the same globs typecheck automatically.
- `biome.json` — `files.includes` covers `**` minus dist/node_modules and
  the tracked build outputs; test files lint under the same rules with no
  config change needed. Formatter stays off; `bun fmt` covers
  `**/*.{ts,tsx,mjs,js,jsx,json,css}` which already includes test files.
- `bunfig.toml` — style is tabs, 100 columns, semicolons, double quotes;
  test files follow it like any other source.
- Repo conventions: real implementation only, no mocks in the testing
  sense (there is no test suite to copy — model the suite shape on Bun's
  own `bun:test` docs idiom: `import { describe, expect, test } from
  "bun:test"`, one file per module beside its source); `.tsx` exports
  components only, shared data lives in a sibling `.ts`, so pure-logic
  suites target `.ts` helpers and named pure functions, not rendered trees.
- Bun 1.4.4 ships `bun:test` with no new dependency (`bun.lock` untouched).

## Commands you will need

| Purpose   | Command                        | Expected on success              |
|-----------|--------------------------------|----------------------------------|
| Tests     | `bun test shared/ templates/` | all pass                         |
| Typecheck | `bun check`                    | exit 0, no errors                |
| Lint      | `bun run lint`                 | exit 0, no diagnostics           |
| Format    | `bun fmt <new files>` then `bun run fmt:check` | all formatted      |
| Gates     | `bun run audit`                | `kit checks PASS`, exit 0        |

## Scope

**In scope**: `package.json` (`test` script + `prepublishOnly` chain),
characterization suites for the shared pure logic other plans verify
against: `xTickIndices` stride/crowding, sparkline normalization,
`formatMoney` boundaries, OrderDesk fallback, kanban `commitDrag` /
`computeTarget` slot math, form-wizard validation matrix, grouping buckets.
One suite file per module beside its source
(`shared/revenue-chart.test.ts`, etc.).

**Out of scope**: fixing any behavior these suites pin (plans 001/004/006/
008 do that — here you pin current intended behavior, warts noted as
failing-or-guarded cases where the fix plan says so); rendered-tree or
browser tests (Bun runner + pure logic only in this plan); touching
`scripts/check.ts`, theme outputs, or any template.

## Git workflow

- Branch: `advisor/002-test-baseline`
- Commit per suite or logical unit; message style matches `git log --oneline`
  (imperative, e.g. `Pin RevenueChart tick stride with characterization tests`).
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Add the runner, no suites yet

- Add `"test": "bun test shared/ templates/"` to `package.json` scripts
  (alphabetical placement is not the convention — the scripts list runs
  audit, fonts:sync, build, dev, preview, theme:build, icons:build,
  theme:check, icons:check, entry:check, prepublishOnly, fmt, fmt:check,
  lint; append `test` after `lint`).
- Insert `bun run test &&` into `prepublishOnly` immediately before
  `bunx react-doctor@latest --score` so publish runs tests last-but-one,
  after lint.
- `bun test shared/ templates/` on the green tree → `0 pass, 0 fail`
  (runner works, nothing to run yet). `bun check` → exit 0.

**Verify**: `bun run test` exits 0 with zero tests found; `bun run audit`
still prints `kit checks PASS`.

### Step 2: Pin the helpers other plans depend on

Write characterization suites (current intended behavior, not fixed
behavior) for, in this order:
1. `xTickIndices` (`shared/revenue-chart.tsx:104-132`) — empty, single,
   stride, crowded-final-tick cases. Note in a comment which cases plans
   001 changes (empty must stop returning `[-1]`).
2. Sparkline max/range normalization (`shared/sparkline.tsx:40-74`) —
   nonzero, empty, all-zero. Comment which cases plan 001 changes.
3. `formatMoney` (`shared/format-money.ts:1-2`) — integers, cents,
   negatives, NaN/Infinity (pin current output; plan 004 decides the
   contract).
4. OrderDesk fallback (`shared/order-desk.tsx:116`) — valid indexes
   render, out-of-range currently throws (pin with `expect().toThrow()`;
   plan 001 converts these to fallback cases).
5. Kanban `commitDrag` / `computeTarget` — slot resolution boundaries
   (plan 008's cases).
6. Grouping buckets and form-wizard validation matrix — boundary cases
   only (plans 008 + follow-ups consume them).

**Verify**: `bun test shared/ templates/` → all pass; each suite file
names the plan that will change its pinned behavior in a header comment.

### Step 3: Wire the gates and format

- `bun fmt` the new suite files, then `bun run fmt:check` → all formatted.
- `bun run lint` → no diagnostics (test files lint under existing rules).
- `bun run audit` → `kit checks PASS` (new files must not trip the XLE,
  link, or chart-vocab gates — suites import helpers, not components, so
  they stay out of the template-only gates; if a gate flags a suite, that
  is a STOP condition, not a gate to edit).

**Verify**: `bun check && bun run test && bun run audit` → all green in
one chain.

## Test plan

This plan IS the test plan. Coverage bar for landing: every helper named
in Step 2 has a suite; every suite has empty + single + boundary cases
where the domain admits them; every case that a later plan will change
carries a comment naming that plan number.

## Done criteria

Machine-checkable. ALL must hold:

- [ ] `bun run test` exits 0 and runs ≥6 suite files
- [ ] `bun check`, `bun run lint`, `bun run fmt:check` all exit 0
- [ ] `bun run audit` prints `kit checks PASS`
- [ ] `prepublishOnly` contains `bun run test` before `react-doctor`
- [ ] Suites that pin behavior plans 001/004/006/008 will change name those plans in comments
- [ ] No files outside the in-scope list are modified (`git status`)
- [ ] `plans/README.md` status row updated

## STOP conditions

Stop and report back (do not improvise) if:

- `bun test` needs a new dependency (it must not — `bun:test` ships with Bun).
- Any existing gate flags a suite file (do not edit the gate; report which
  gate and which file).
- A characterization case reveals the "intended" behavior is itself a crash
  with no honest pin (e.g. `xTickIndices([])` → `[-1]`) — pin it as
  `toThrow`/documented-wrong with the plan number, do not fix it here.
- The fix appears to require touching source outside test files and
  `package.json`.

## Maintenance notes

- New shared helpers get a suite in the same commit as the helper — the
  gate that enforces this is human review until someone gates suite
  existence in `check.ts` (deliberately not this plan).
- `bun test` runs in `prepublishOnly` before `react-doctor`; a slow suite
  slows publish — keep suites to pure logic, no rendering, no network.
- Follow-up explicitly deferred: rendered-tree interaction tests (drag,
  filter, drawer) stay manual until a browser harness exists.
