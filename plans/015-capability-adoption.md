# Plan 015: Give the unadopted core 0.7.x capabilities a first consumer or a dated revisit

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat a0ceb6a..HEAD -- templates/ demo/ .agents/skills/astryx-dracula/SKILL.md`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P3
- **Effort**: S
- **Risk**: LOW (one-site addition or docs stamp; theme parity already ships)
- **Depends on**: none
- **Category**: direction (adoption spike with dated stamps)
- **Planned at**: commit `a0ceb6a`

## Why this matters

Core 0.7.x shipped capabilities this kit deliberately left on the shelf,
and every template review since has relitigated them. `Selector
variant="secondary"` — a borderless neutral trigger reading as the
sibling of a secondary Button — has no template consumer because no
Selector sits next to a secondary Button; theme parity already ships, so
adoption is one qualifying site. `Timer`, `Item` swipe actions,
`Pagination variant="compact"`, and `useTableRowExpansion panelVariant`
were rejected with reasons (deterministic clock-free fixtures; swipe
unreachable by keyboard/mouse; no Pagination; no row expansion) but carry
no revisit version — so the rejections age silently while core moves on.
Product value: a form surface where the secondary Selector finally reads
as its sibling, plus a dated end to re-litigating four settled calls.

## Current state

- `SKILL.md:136-144` — secondary Selector rule (mechanical: `input` =
  form field, `secondary` matches adjacent secondary Button, `ghost`
  matches adjacent ghost Button), "No template uses it today," theme
  weight pinned to normal (only 400 + 600 faces ship).
- `SKILL.md:146-150` — the four deliberate non-adoptions with reasons,
  no revisit versions.
- Upstream rule to verify live before adopting: re-read core's Selector
  variant contract (`node_modules/@astryxdesign/core` Selector source or
  CLI docs) — if the rule changed since the SKILL note, STOP and report.
- Repo conventions: adopt with a comment citing the upstream rule;
  fixtures stay deterministic and clock-free (Timer rejection reason —
  do not "verify" with a live clock).

## Commands you will need

| Purpose   | Command                  | Expected on success  |
|-----------|--------------------------|----------------------|
| Search    | `rg -n "Selector" templates/ demo/` | site inventory |
| Tests     | `bun test`               | all pass             |
| Gates     | `bun run audit`          | `kit checks PASS`    |

## Scope

**In scope**: ONE qualifying secondary-Selector site (or a fixture note
proving none qualifies); four revisit-version stamps in SKILL; the
adopting comment.

**Out of scope**: adopting Timer/swipe/compact-Timer/panelVariant (stamps
only); new templates; theme changes (parity already ships); touching
`scripts/check.ts` (no new gate — a stamp is prose with a version).

## Git workflow

- Branch: `advisor/015-capability-adoption`
- One or two commits; message style matches `git log --oneline`
  (imperative).
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Search for the qualifying site

`rg -n "Selector" templates/ demo/` — for each hit, check adjacency to
a secondary Button per the upstream mechanical rule. If exactly one (or
more) qualifies: adopt at the best one with a comment citing the rule
(`// secondary: matches the adjacent secondary Button per <core rule source>`).
If none qualifies: add a dated fixture note in SKILL beside the existing
paragraph ("rechecked at 0.7.10 — no Selector sits next to a secondary
Button") instead of forcing an adoption that violates the rule's own
mechanics.

### Step 2: Stamp the four rejections

Append revisit versions to each (`Timer`, swipe, compact, panelVariant):
"revisit at core 0.8 / next capability audit" — pick the concrete next
trigger (a core minor bump), not "someday." One line each, same voice as
the existing reasons.

### Step 3: Verify

`bun run audit` green (XLE header updated with the file if the Selector
import list changed — never the header alone). Eyeball the adopted site:
trigger must read as the Button's sibling, not a mismatched field.

## Test plan

No new suites (plan 002 covers helpers; this is a one-site prop +
prose). Verification is the audit + eyeball + the upstream-rule citation
being checkable.

## Done criteria

- [ ] One adopted site with rule citation, OR a dated no-qualifying-site note
- [ ] Four rejections carry revisit versions
- [ ] `bun run audit` green; adopted site eyeballed
- [ ] Only in-scope files modified; `plans/README.md` updated

## STOP conditions

- Core's Selector variant contract changed since the SKILL note (report
  the new rule; do not adopt under stale mechanics).
- No site qualifies AND the maintainer wants one anyway (report — forcing
  it breaks the rule being adopted).
- The adopted site trips any gate (report which; do not edit the gate).

## Maintenance notes

- The revisit versions are the plan's real output — when core bumps, the
  stamps say exactly which four calls to re-examine.
- Any second secondary-Selector site follows the same comment shape.
- Timer stays out until fixtures can tolerate a clock — that constraint
  is load-bearing, not aesthetic.
