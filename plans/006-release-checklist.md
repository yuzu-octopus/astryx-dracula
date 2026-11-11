# Plan 006: Align the release checklist with the prepublishOnly chain

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat a0ceb6a..HEAD -- USAGE.md README.md package.json`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none (note: plan 002 inserts `bun run test` into
  `prepublishOnly` — re-read the chain in Step 1 and include it if landed)
- **Category**: docs
- **Planned at**: commit `a0ceb6a`

## Why this matters

The release checklist no longer discharges the human publish step it
exists for. `USAGE.md:166` step 3 lists four gates
(`theme:build`, `theme:check`, `audit`, `react-doctor`); `USAGE.md:168`
step 5 says `npm publish` runs "the same four gates" via `prepublishOnly`.
But `package.json` `prepublishOnly` runs nine steps —
`bun audit && bun run theme:check && bun run icons:check && bun run entry:check && bun run audit && bun check && bun run fmt:check && bun run lint && bunx react-doctor@latest --score` —
with `bun audit` twice (the builtin vulnerability scan, then the kit gate
— `README.md:77-79` explains the collision). A release following the
checklist can pass its four listed gates yet fail publish on
`icons:check` / `entry:check` / `lint` / `fmt:check`, or waste a cycle on
the duplicated audit. The fix is prose + one optional dedupe, no gate
change.

## Current state

- `USAGE.md:160-168` — Release checklist, steps 1-5. Step 3 names four
  gates; step 4 (counts cited with commands) is correct; step 5 claims
  "the same four gates".
- `package.json:113` — `prepublishOnly` is the nine-step chain above
  (re-read it live in Step 1; plan 002 may have inserted `bun run test`).
- `README.md:63-75` Scripts table lists `audit`, `theme:build`,
  `theme:check`, `build`, `fmt`, `fmt:check`, `lint`, plus the
  `bun audit`-vs-`audit` note — but omits `icons:build`, `icons:check`,
  `entry:check`, `fonts:sync`. The SKILL's gate-reach section
  (`SKILL.md:278+`, "What `check.ts` actually gates") is the fuller
  reference — link to it, do not duplicate it.
- Repo convention: docs cite commands; publishing is deliberately a human
  step (no publish workflow in CI).

## Commands you will need

| Purpose   | Command                        | Expected on success              |
|-----------|--------------------------------|----------------------------------|
| Gates     | `bun run audit`                | `kit checks PASS`, exit 0        |

(`fmt:check`/`lint` cover prose? Markdown is not formatted by either tool
per `USAGE.md:179` — no format step applies to this plan.)

## Scope

**In scope**: `USAGE.md` checklist steps 3 + 5; `README.md` Scripts table
(three missing rows + gate-summary lines 13-14).

**Out of scope**: any script change except the optional audit dedupe
below; `scripts/check.ts`; the SKILL gate-reach section (link target,
not edited); CI workflows.

## Git workflow

- Branch: `advisor/006-release-checklist`
- Commit per document; message style matches `git log --oneline`
  (imperative, e.g. `List every prepublish gate in the release checklist`).
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Re-read the live chain

Print `package.json` `prepublishOnly` verbatim. If plan 002 has landed,
it contains `bun run test` — the rewritten step 3 must list it. If the
chain differs from this plan's nine-step quote in any other way, STOP
and report the live chain.

### Step 2: Rewrite steps 3 and 5

- Step 3 becomes the literal `prepublishOnly` sequence in order (each
  gate named with its command), so following the checklist IS running
  publish's gates. Keep step 5 as a pointer to that list ("`npm publish`
  re-runs step 3 via `prepublishOnly`"), not a second list.
- Annotate the double `bun audit` inline (first is the builtin
  vulnerability scan, second is the kit gate — cite `README.md:77-79`),
  and either dedupe it (single `bun audit` + `bun run audit` is already
  what the chain does; the waste is running the pair at both step-3 time
  and publish time — say so) or keep both runs with the reason stated.
  Optional code change, maintainer's call: removing the first `bun audit`
  from `prepublishOnly` is safe (step 3 runs it) but changes the chain —
  default to prose-only unless review asks for the dedupe.

### Step 3: Complete the Scripts table

- Add the missing rows: `icons:build`, `icons:check`, `entry:check`,
  `fonts:sync` (one line each, same table voice).
- Expand the two gate summaries (`README.md:13-14`): freshness covers
  theme + icons + entry; `audit` covers palette, contrast, packaging,
  XLE, exports, semantics — with a link to the SKILL gate-reach section
  instead of a second enumeration.

### Step 4: Verify

`bun run audit` → `kit checks PASS` (docs-only, but the checklist now
claims the chain — run it once). Confirm no other doc still says "four
gates": `rg -n "same four gates|four gates" README.md USAGE.md
AGENTS.md .agents/skills/` → no matches.

## Test plan

Docs-only: grep-negative for the stale claim plus one full gate run
proving the rewritten step 3 executes as written.

## Done criteria

Machine-checkable. ALL must hold:

- [ ] Step 3 lists every `prepublishOnly` gate in order, including `test` if plan 002 landed
- [ ] Step 5 points at step 3 instead of repeating a gate list
- [ ] The double `bun audit` is annotated (or deduped with the reason in the commit message)
- [ ] Scripts table has all four missing rows; gate summaries link the SKILL section
- [ ] `rg "four gates" <docs>` → no matches
- [ ] `bun run audit` exits 0
- [ ] No files outside the in-scope list are modified (`git status`)
- [ ] `plans/README.md` status row updated

## STOP conditions

Stop and report back (do not improvise) if:

- The live `prepublishOnly` differs from this plan's quote beyond the
  expected `test` insertion.
- The `icons:check` freshness semantics changed (the plan asserts what
  the command checks — re-read the script line if unsure).
- The dedupe looks load-bearing (some gate depends on the double run) —
  keep both runs and say why.

## Maintenance notes

- Any future `prepublishOnly` change must update checklist step 3 in the
  same commit — reviewer: check for this.
- The SKILL gate-reach section is the detailed reference; README stays a
  summary with a link, never a second enumeration to drift.
- Follow-up explicitly deferred: DX-01's single `verify` DAG is plan 011,
  which may subsume this checklist — coordinate, do not duplicate.
