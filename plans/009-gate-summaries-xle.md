# Plan 009: Narrow README gate summaries and promote the XLE rule to the point of use

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat a0ceb6a..HEAD -- README.md USAGE.md AGENTS.md .agents/skills/astryx-dracula/SKILL.md`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P3
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none (coordinate with plan 006 — both touch README/USAGE;
  land in either order, but do not edit the same lines twice)
- **Category**: docs
- **Planned at**: commit `a0ceb6a`

## Why this matters

Two small docs gaps cause repeated review cost. `README.md:13-14` says
`theme:check` asserts freshness and `audit` asserts palette-plus-contrast,
while the Scripts table (`:67-75`) omits `icons:build`, `icons:check`,
`entry:check`, and `fonts:sync` entirely — so a reader under-runs three
documented gates and meets them first at publish failure. And the XLE
one-directionality rule (a template may import a component it does not
put in the header, but a header may not name a component the template
does not import) lives only in `SKILL.md:310-315` and `AGENTS.md:104-109`,
while the template sections of `USAGE.md:76-84` and `README.md:57` tell
authors XLE headers exist with no direction statement — so every header
edit relitigates whether completeness means import-everything or
name-what-renders.

## Current state

- `README.md:13` — Features bullet: "No gate asserts these counts —
  `bun run theme:check` asserts freshness, `bun run audit` asserts palette
  purity and contrast."
- `README.md:63-75` — Scripts table: `audit`, `theme:build`,
  `theme:check`, `build`, `fmt`, `fmt:check`, `lint`,
  `bun audit`-vs-`audit` note. Missing: `icons:build`, `icons:check`,
  `entry:check`, `fonts:sync`.
- `SKILL.md:278+` ("What `check.ts` actually gates — and what it does
  not") — the detailed gate-reach reference. README summarizes; SKILL is
  the link target. Read the section live before summarizing it.
- XLE rule sources: `SKILL.md:310-315` (full statement incl. shared-module
  following); `AGENTS.md:104-109` (condensed). Template sections needing
  the sentence: `USAGE.md:76-84`, `README.md:57`, `AGENTS.md` XLE
  paragraph.
- The gate itself: `scripts/check.ts:927-988` — fails when a header names
  a component the template does not import (plus transitive shared
  imports); extra imports are fine. Copy the rule FROM the gate's
  behavior, not from memory.

## Commands you will need

| Purpose   | Command                        | Expected on success              |
|-----------|--------------------------------|----------------------------------|
| Gates     | `bun run audit`                | `kit checks PASS`, exit 0        |

(Markdown is not formatted by either tool — no format step applies.)

## Scope

**In scope**: `README.md` (two summaries + four rows),
`USAGE.md` template section (one sentence),
`AGENTS.md` XLE paragraph (one sentence).

**Out of scope**: plan 006's checklist steps and Scripts-table rows that
overlap (coordinate — if plan 006 already added the four rows, only the
summaries remain here); `scripts/check.ts`; the SKILL section itself;
`public/llms.txt`.

## Git workflow

- Branch: `advisor/009-gate-summaries-xle`
- Commit per document; message style matches `git log --oneline`
  (imperative).
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Coordinate with plan 006

Read the live Scripts table. If plan 006 already added `icons:build`,
`icons:check`, `entry:check`, `fonts:sync` rows, skip re-adding them and
do the summaries + XLE sentence only. If plan 006 has not landed, add
the four rows in the table's voice (coordinate at review to avoid a
double-add — note in the commit message which plan owned the rows).

### Step 2: Narrow the summaries

- `README.md:13-14`: freshness covers theme + icons + entry
  (`theme:check`, `icons:check`, `entry:check`); `audit` covers palette,
  contrast, packaging, XLE, exports, semantics. One line each, then a
  link to the SKILL gate-reach section — never a second enumeration.
- Keep the "No gate asserts these counts" clause accurate (plan 003 may
  have reworded it — read it live).

**Verify**: summaries name all three freshness gates and the six audit
families, each in one line plus the SKILL link.

### Step 3: Promote the XLE sentence

Copy the one-directional sentence verbatim from `SKILL.md:310-315` into
`USAGE.md:76-84` (template section) and confirm `AGENTS.md:104-109`
states it (extend only if the condensed form lost the direction).
`README.md:57` gets the short form ("each with an XLE header naming
what it renders — imports beyond the header are fine") or the same
sentence if space allows. One rule, three places, same words.

**Verify**: `rg -n "one-directional|may import|must not name|imports none of" USAGE.md AGENTS.md README.md .agents/skills/` → the rule text present at all three points of use plus the SKILL source.

### Step 4: Verify

`bun run audit` → `kit checks PASS`. Confirm no second enumeration
drifted from the SKILL section (diff the family lists by eye).

## Test plan

Docs-only: grep-positive for the rule at all points of use, no stale
"palette-plus-contrast" summary remains, one full gate run.

## Done criteria

Machine-checkable. ALL must hold:

- [ ] README summaries name theme+icons+entry freshness and the six audit families + SKILL link
- [ ] Four missing script rows exist exactly once (here or plan 006 — note the owner in the commit)
- [ ] XLE one-directionality sentence present verbatim at all three points of use
- [ ] `bun run audit` exits 0
- [ ] No files outside the in-scope list are modified (`git status`)
- [ ] `plans/README.md` status row updated

## STOP conditions

Stop and report back (do not improvise) if:

- Plan 006 already rewrote these lines differently (coordinate, do not
  double-edit).
- The live gate behavior contradicts the SKILL sentence (the gate is
  truth — report the drift instead of copying stale prose).
- The SKILL gate-reach section moved or was renamed (fix the link
  target, report the move).

## Maintenance notes

- README stays a summary with a link; any future gate family goes in the
  SKILL section first, README second, never README alone.
- The XLE sentence is load-bearing onboarding — any template-authoring
  doc added later copies it verbatim.
- Follow-up explicitly deferred: retained-shim/open-question annotations
  are plan 010, not this plan.
