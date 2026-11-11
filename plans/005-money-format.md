# Plan 005: Unify the two money formats on one helper

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat a0ceb6a..HEAD -- shared/format-money.ts templates/table-tree.tsx templates/detail-page.tsx templates/payment-form.tsx templates/product-detail.tsx templates/product-gallery.tsx`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: plans/002-test-baseline.md
- **Category**: tech-debt
- **Planned at**: commit `a0ceb6a`

## Why this matters

The same archetype — a price or value cell — renders two ways.
`shared/format-money.ts:1-2` is `` `$${n.toFixed(2)}` `` (2-decimal,
manual `$`), consumed by `detail-page`, `payment-form`,
`product-detail`, `product-gallery`. `table-tree.tsx:276-282` builds a
separate `Intl.NumberFormat("en-US")` pair with
`maximumFractionDigits: 0` (0-decimal, locale currency). A currency or
rounding change must touch N templates in lockstep today, and the two
already disagree on decimals. The shared helper is the sanctioned source
(the audit found four call sites on it); the outlier is one file.

## Current state

- `shared/format-money.ts:1-2`:
  `export function formatMoney(n: number): string { return `$${n.toFixed(2)}`; }`
- Outlier — `templates/table-tree.tsx:275-282`:
  `const numberFormat = new Intl.NumberFormat("en-US");` plus
  `const currencyFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });`
- Sanctioned call sites (do not touch their rendering, only their import
  if the signature changes compatibly): `detail-page.tsx:346,349,391,401,
  413,425,433,450`; `payment-form.tsx:214,296,304,312,320,627,636`;
  `product-detail.tsx:148,151`; `product-gallery.tsx:100`.
- Repo conventions: `.tsx` exports components only, data/format helpers
  live in `.ts`; extend the helper with an options arm rather than a
  second helper; plan 002 pins `formatMoney` boundaries first.

## Commands you will need

| Purpose   | Command                        | Expected on success              |
|-----------|--------------------------------|----------------------------------|
| Tests     | `bun test shared/`             | all pass                         |
| Typecheck | `bun check`                    | exit 0, no errors                |
| Lint      | `bun run lint`                 | exit 0, no diagnostics           |
| Format    | `bun run fmt:check`            | all formatted                    |
| Gates     | `bun run audit`                | `kit checks PASS`, exit 0        |

## Scope

**In scope**: `shared/format-money.ts` (options arm), the
`table-tree.tsx:275-282` outlier (migrate to the helper), and the plan-002
suite for `formatMoney`.

**Out of scope**: the four sanctioned call sites' rendering (byte-identical
unless the decided contract says otherwise); currency/locale configurability
beyond what the outlier needs (no new locale prop, no settings wiring);
`shared/order-desk.tsx` (plan 001).

## Git workflow

- Branch: `advisor/005-money-format`
- Commit per step; message style matches `git log --oneline`
  (imperative, e.g. `Unify table-tree currency on formatMoney`).
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Run plan 002 first, pin current outputs

`formatMoney` boundaries (integers, cents, negatives, NaN/Infinity) are
pinned in plan 002 before this plan changes the helper. If plan 002 is
not DONE, STOP.

### Step 2: Extend the helper, migrate the outlier

- Add an options arm to `formatMoney` covering the outlier's need
  (0-decimal integer currency), e.g.
  `formatMoney(n, { decimals: 0 })` — keep the default call shape
  (`formatMoney(n)`) byte-identical so the four sanctioned call sites do
  not change rendering.
- Replace the `table-tree.tsx:276-282` `Intl` pair with the helper.
  Decide the visible contract explicitly and state it in the commit
  message: either table-tree keeps 0-decimal (helper gains the arm, tree
  passes it — today's rendering preserved) or table-tree moves to
  2-decimal (one visible change, four templates agree). Default to
  preserving today's rendering unless the maintainer says otherwise in
  review — this plan unifies the mechanism, not the decimals.

**Verify**: `bun test shared/` → pass, including the new decimals-arm
cases. `bun check` → exit 0. No sanctioned call site changed output.

### Step 3: Full gates

`bun run audit` → `kit checks PASS`. `bun run lint` → no diagnostics.
`bun run fmt:check` → all formatted.

## Test plan

Plan 002's `formatMoney` suite plus: decimals-arm cases (0, 2, default);
table-tree's migrated call renders the same string the `Intl` pair
produced (pin one representative value). Real implementation, no mocks.

## Done criteria

Machine-checkable. ALL must hold:

- [ ] Exactly one money formatter exists; the `table-tree.tsx:276-282` `Intl` pair is gone
- [ ] `grep -rn "NumberFormat" templates/ shared/ demo/` → no matches (outside comments explaining the removal)
- [ ] Default `formatMoney(n)` output is byte-identical for all existing call sites
- [ ] `bun test`, `bun check`, `bun run lint`, `bun run fmt:check`, `bun run audit` all exit 0
- [ ] No files outside the in-scope list are modified (`git status`)
- [ ] `plans/README.md` status row updated

## STOP conditions

Stop and report back (do not improvise) if:

- Plan 002 is not DONE.
- The outlier's `Intl` pair covers a need the options arm cannot express
  (a second currency, a locale) — report it instead of growing the helper
  into a currency system.
- Unifying changes any sanctioned call site's rendered string.

## Maintenance notes

- New price cells use `formatMoney`, never inline `Intl` or template
  literals — reviewer: reject both on sight.
- NaN/Infinity/negative contract is decided in plan 002's pin and
  preserved here; changing it later means changing the suite first.
- A real multi-currency future reopens this helper deliberately — that is
  a design plan, not a follow-up fix.
