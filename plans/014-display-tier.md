# Plan 014: Decide the fate of the unreachable 42px display tier

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat a0ceb6a..HEAD -- astryx-theme.ts theme.css tokens.css templates/ demo/ .agents/skills/astryx-dracula/SKILL.md BRAND.md`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P3
- **Effort**: M (spike is S; removal is M if consumers exist)
- **Risk**: MED (removal is breaking for direct consumers; keep path needs a gate)
- **Depends on**: none (read plan 010's 42px annotation if landed — update
  it to decided)
- **Category**: direction (one decision, per SKILL: "is 42px reachable at all")
- **Planned at**: commit `a0ceb6a`

## Why this matters

`--text-display-1-size` (42px) reaches zero consumers and `theme.css`
ships no `.size-5xl` escape hatch, so 42px has no raw-size route either —
it is a tier nothing can reach. The SKILL frames it as exactly one
decision ("is 42px reachable at all"), deliberately not answered. An
unreachable tier is worse than a missing one: it invites one-off 42px
hacks the moment a marketing template wants a hero, and every future
hero review relitigates exceptional use. Dropping it yields a smaller,
honest type API; sanctioning it (GOV.UK-style exceptional circumstances)
settles hero sizing for every future marketing template. Product value
either way: hero sizing stops being a per-template negotiation.

## Current state

- Tier: `--text-display-1-size` → `var(--font-size-5xl)` = 42px
  (`theme.css:134`; applied at `:451` and `:499` in generated rules, but
  with zero `type="display-1"` consumers the rules are dead).
  `SKILL.md:276` states zero consumers + no escape hatch + open question.
- Reachability gate (`check.ts:1602-1619`): fails when a consumed
  `display-N` type has no `.astryx-<el>[data-type]` rule — the inverse
  (a rule with no consumers) is NOT gated, which is why this tier
  survives silently.
- Ladder context (`BRAND.md` Dims + SKILL heading ladder): h1 24 / h2 20 /
  h3 16 pinned; Astryx `Heading` resolves scale roles, so level 3 renders
  the 17px `lg` step — no ladder needs 42px today. `--text-display-3-size`
  (29px) is the KPI-numeral role, never a heading.
- Only 400 + 600 font faces ship (SKILL) — weight interplay matters if
  the tier is kept for heroes.

## Commands you will need

| Purpose   | Command                  | Expected on success        |
|-----------|--------------------------|----------------------------|
| Reach     | `rg -l 'type="display-1"' templates/ shared/ demo/` | empty (confirm zero) |
| Gates     | `bun run audit`          | `kit checks PASS`          |
| Rebuild   | `bun run theme:build` then `bun run theme:check` | up to date |

## Scope

**In scope**: the spike (reachability proof), EITHER removal (token +
mirror + generated rules + docs) OR exceptional-use sanction (rule +
approval gate), plan-010 annotation update, SKILL/BRAND decision record.

**Out of scope**: other display tiers (display-2/3 stay); heading-ladder
changes; hero redesigns; the keep-path gate must not become a second
XLE-complexity gate (one check, not a framework).

## Git workflow

- Branch: `advisor/014-display-tier`
- Spike commit, then decision commit; message style matches
  `git log --oneline` (imperative, e.g. `Drop the unreachable 42px display tier`).
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Spike — prove reachability or its absence

`rg 'type="display-1"' templates/ shared/ demo/` and
`rg 'display-1' astryx-theme.ts theme.css tokens.css`. Confirm: (a) zero
type consumers, (b) no `.size-5xl` escape hatch in `theme.css`, (c) the
token's only presence is definition + dead generated rules. If ANY live
consumer exists, STOP and report (the premise changed — the plan becomes
"gate the live tier," not "drop or sanction").

### Step 2a: REMOVE (default if spike confirms zero)

Delete the tier from `astryx-theme.ts`, re-mirror (`tokens.css` edit via
theme change, never hand-edit per USAGE), rebuild, confirm the generated
rules vanish. Record as breaking in the commit message (direct token
consumers outside this repo lose it — major-note for the next release).
Update SKILL/BRAND: tier removed, heroes use display-2/3 + scale roles.

### Step 2b: SANCTION (only if the maintainer wants exceptional heroes)

Write the exceptional-circumstances rule (when 42px is allowed, what
approves it) in SKILL + BRAND, and add a display-1-needs-approval gate:
any NEW `type="display-1"` consumption fails without the sanction
comment/shape. Keep it one check.

### Step 3: Verify

`bun run theme:build && bun run theme:check && bun run audit` green.
`rg display-1` shows only the decision record (remove path) or the
rule + gate (sanction path). Update plan 010's 42px annotation to the
decision.

## Test plan

Spike output is the evidence (paste the empty `rg` results in the commit
message). Remove path: build + gates + `rg` silence. Sanction path:
probe consumption with/without sanction trips/clears the gate.

## Done criteria

- [ ] Spike proves zero live consumers (or STOP fired with the consumer named)
- [ ] Tier removed with breaking-note, OR sanction rule + approval gate landed
- [ ] SKILL + BRAND record the decision; plan-010 annotation updated
- [ ] `theme:build`, `theme:check`, `audit` green
- [ ] Only in-scope files modified; `plans/README.md` updated

## STOP conditions

- A live consumer exists (premise false — report, do not delete under it).
- Removal breaks `theme:check` byte-compare expectations elsewhere
  (report which expectation; do not hand-edit generated files).
- The sanction gate needs shared-module following or XLE-grade complexity
  (cut to a comment-convention + review rule instead).

## Maintenance notes

- This is the "one decision" SKILL describes — once recorded, any future
  42px request cites it or reopens it explicitly, never silently.
- If display-2/3 ever hit zero consumers, the same spike shape applies —
  but that is a new plan, not scope creep here.
