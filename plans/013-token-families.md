# Plan 013: Wire or shelve the ANSI-bright and Functional token families

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat a0ceb6a..HEAD -- astryx-theme.ts tokens.css theme.css shared/chart-hues.ts .agents/skills/astryx-dracula/SKILL.md BRAND.md`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P3
- **Effort**: M (spike + wire-or-shelve + gates)
- **Risk**: MED (wiring invites status-encoding misuse — the never-status
  boundary is the load-bearing part)
- **Depends on**: none (read plan 011's namespace notes if landed)
- **Category**: direction (design spike, not build-everything)
- **Planned at**: commit `a0ceb6a`

## Why this matters

Two token families ship dead. `--dracula-ansi-bright-*` (eight hues) is
documented, specced, mirrored in `tokens.css` — and wired to no semantic
token ("reach for one when a base hue is too quiet, or when a chart
series must go past the base eight" — no consumer does).
`--color-functional-*` carries the UI Functional palette (interactive
elements, borders, indicators) and no shipped component consumes it
(accent ring does that job instead). Product value if wired: a 9th-plus
chart series vocabulary the README already promises, and a documented
interactive/border vocabulary. Product value if shelved: two families of
dead inventory stop inviting hand-rolled workarounds. Either is better
than the current middle: shipped, documented, unwired.

## Current state

- Bright row: `tokens.css` only (`#FF6E6E #69FF94 #FFFFA5 #D6ACFF
  #FF92DF #A4FFFF #FFFFFF #6272A4`), `SKILL.md:500-503` documents them
  as spec values wired to no semantic token. Categorical chart set
  already borrows two brights (`#A4FFFF` teal, `#D6ACFF` indigo per
  `BRAND.md:45-47`) — the precedent for bright consumption.
- Functional: `BRAND.md` status-surfaces + SKILL exact-token list
  (`:409+`, `:457-458`); constraint is NEVER-status, never editor/terminal
  use; accent owns rings today.
- Hard boundaries (non-negotiable, from BRAND + SKILL): purple means
  tappable — never encode data with purple; Functional never a status
  channel; Orange attention/constants only, never warning; chart marks
  take `--color-data-*` role tokens, scene art takes `SCENE_HUES`.
- Type-level precedent: `chart-hues.ts` / `chart-legend` / `data-bar`
  template-literal unions reject non-role tokens at compile time; the
  chart-vocab gate (`check.ts:1417-1424`) covers chart modules only.

## Commands you will need

| Purpose   | Command                  | Expected on success        |
|-----------|--------------------------|----------------------------|
| Tests     | `bun test`               | all pass                   |
| Typecheck | `bun check`              | exit 0                     |
| Gates     | `bun run audit`          | `kit checks PASS`          |

## Scope

**In scope**: spike mapping candidate roles; ONE wiring-or-shelving
decision for both families; type + gate enforcement of the decision;
doc updates (BRAND/SKILL) stating it.

**Out of scope**: new chart series beyond the mapped roles; touching the
purple rule; status-channel changes; scene-art vocabulary (plan notes in
011 cover the namespace split — do not relitigate here).

## Git workflow

- Branch: `advisor/013-token-families`
- Spike commit, then decision commit; message style matches
  `git log --oneline` (imperative).
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Spike — map candidate roles

For brights: which semantic roles (if any) may consume each bright
without breaking the purple/never-status rules — chart series 9+ is the
named candidate. For Functional: borders/indicators/interactive edges
that accent currently covers — name the exact tokens accent would yield.
For each candidate: the role, the family member, the rule it cannot
break, and a consumer (or "no qualifying consumer" — that finding IS the
shelve case). If neither family has a qualifying consumer, recommend
SHELVE for both with a no-new-consumer gate.

### Step 2: Execute wire or shelve

- WIRE: add the role tokens through `astryx-theme.ts` (never raw hexes),
  mirror in `tokens.css`, extend the template-literal unions + chart-vocab
  gate to the new roles, rebuild (`bun run theme:build`) and confirm
  `theme:check` + palette-purity green.
- SHELVE: mark both families explicitly reserved in BRAND + SKILL (one
  paragraph each: "reserved, not for consumption") and add a
  no-new-consumer gate (fail on any new `--dracula-ansi-bright-*` /
  `--color-functional-*` consumption outside the shelve list).

**Verify**: `bun run theme:build && bun run theme:check && bun run audit`
green; decision paragraph exists in both docs.

## Test plan

Spike is prose. If WIRE: plan-002-style cases for the new roles
(resolution + contrast floors). If SHELVE: gate fires on a probe
consumption added-then-removed in the same commit (prove the tripwire
trips).

## Done criteria

- [ ] Each family has a recorded fate (WIRED with roles, or SHELVED with tripwire)
- [ ] Types + gates enforce the fate; docs state it in both BRAND and SKILL
- [ ] `theme:build`, `theme:check`, `audit`, `bun check` all green
- [ ] Only in-scope files modified; `plans/README.md` updated

## STOP conditions

- The spike finds a candidate role that breaks purple-tappable or
  never-status (report it as rejected, do not wire around the rule).
- Wiring needs a new hex (never — pin against spec values or DERIVED with
  reason, per BRAND).
- The shelve tripwire cannot distinguish old vs new consumption (report;
  do not hand-list every existing line).

## Maintenance notes

- The never-status boundary is the thing to defend in review — any future
  Functional consumption cites this plan's role map or fails.
- If core later ships Functional consumers, revisit shelve-vs-wire with
  the same spike shape.
