# Plan 010: Annotate retained shims and open questions at their point of use

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat a0ceb6a..HEAD -- AGENTS.md BRAND.md shared/settings-rows.tsx .agents/skills/astryx-dracula/SKILL.md .agents/skills/astryx-dracula/references/semantics.md`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P3
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: docs
- **Planned at**: commit `a0ceb6a`

## Why this matters

Four decisions that were deliberately left open keep getting re-litigated
because the rationale lives far from the code it protects. A new
contributor meeting the `href` prop on `settings-rows.tsx`, the
`hasDivider` default, the off-palette `--color-data-neutral`, or the
zero-consumer 42px tier in isolation reads each as a defect — and the
review cycle that closed it replays: delete the shim, repoint the
neutral, drop the token. One retained-because line at each site, pointing
at the ruling doc, ends the loop.

## Current state

Four sites, each with its ruling doc (read both live before annotating):
1. `shared/settings-rows.tsx` — own `href` prop survives as
   accepted-but-unread (callsite compatibility shim), distinct from
   `InfoRow.href` on the data side. Ruled in `AGENTS.md:89-91`.
2. `hasDivider` defaults `true` in the rows module, while the canonical
   panels pass `hasDivider={false}` (`settings-dialog.tsx:406,413`;
   `settings-sidebar.tsx` equivalents; exemplar in
   `references/semantics.md:137-138`). Ruled in `AGENTS.md:89-91` +
   semantics exemplar.
3. `--color-data-neutral: #8C939B` — pinned by this theme, off-palette,
   deliberately not a gray-ramp step. Open question ruled in
   `BRAND.md:133-134` ("Open question, deliberately not answered").
4. `--text-display-1-size` (42px) — zero consumers, no `.size-5xl` escape
   hatch, retention deliberately not answered. Ruled in `SKILL.md:276`.
- Repo convention for such notes: one-line `retained because` /
  `open question` comments at the site, pointing at the ruling section —
  see the existing style of load-bearing comments in `vite.config.ts:6-18`
  (derived-count rationale) and `scripts/check.ts` (gate rationale
  comments that name the failure mode they prevent).

## Commands you will need

| Purpose   | Command                        | Expected on success              |
|-----------|--------------------------------|----------------------------------|
| Gates     | `bun run audit`                | `kit checks PASS`, exit 0        |
| Typecheck | `bun check`                    | exit 0, no errors                |
| Lint      | `bun run lint`                 | exit 0 (comment-only change)     |

## Scope

**In scope**: one-line annotations at the four sites (code comment) plus
the existing ruling paragraphs (pointer back if they lack one — prose
only, no ruling change).

**Out of scope**: changing any of the four decisions (that is plans 011–
013 territory or a maintainer call); `InfoRow`/`actionKind` mechanics;
token values; the `hasDivider` default itself (plan 012).

## Git workflow

- Branch: `advisor/010-retained-shims`
- One commit (four annotations + any pointer prose); message style
  matches `git log --oneline` (imperative, e.g.
  `Annotate retained shims and open questions at point of use`).
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Read all four rulings live

Read `AGENTS.md:89-91`, the semantics exemplar, `BRAND.md:133-134`,
`SKILL.md:276`, and the four code sites. If any ruling paragraph is gone
or any site no longer matches this plan's description, STOP and report
(the decision moved — do not annotate the old shape).

### Step 2: Annotate

One line each, in the file's own comment voice:
1. At the `href` shim: `// retained because: callsite compatibility shim — see AGENTS.md (settings rows); distinct from InfoRow.href.`
2. At the `hasDivider` default: `// retained because: default true; canonical panels pass false explicitly — see AGENTS.md + references/semantics.md.`
3. At `--color-data-neutral`: `// open question, deliberately not answered: off-palette neutral kept over a gray-ramp step — see BRAND.md.`
4. At the 42px tier pin: `// open question, deliberately not answered: whether 42px is reachable at all — see SKILL.md. Do not consume without reading that section.`
(Adapt paths/section names to the live docs; keep each to one line plus
the pointer.)

**Verify**: `rg -n "retained because|open question, deliberately" shared/settings-rows.tsx shared/settings-data.ts astryx-theme.ts theme.css tokens.css` → four hits at the four sites (exact files depend on where each value lives — the pin may be in `astryx-theme.ts`, the tier in `theme.css`/`tokens.css`; annotate where the value is authored).

### Step 3: Gates

`bun run audit` → `kit checks PASS` (comment-only; the `!important` and
comment-stripping gates must not trip on the new words — if a gate
matches annotation text, that is a STOP, not a gate edit).
`bun check` + `bun run lint` → green.

## Test plan

Docs-only: grep-positive for all four annotations; full gate run proving
comment text trips no gate.

## Done criteria

Machine-checkable. ALL must hold:

- [ ] All four sites carry a one-line retained/open-question note with a ruling pointer
- [ ] `rg "retained because|open question, deliberately"` → ≥4 hits at the right sites
- [ ] `bun run audit`, `bun check`, `bun run lint` all exit 0
- [ ] No ruling paragraph was changed (prose pointers only — `git diff` on the ruling docs shows additions, not edits, or nothing)
- [ ] No files outside the in-scope list are modified (`git status`)
- [ ] `plans/README.md` status row updated

## STOP conditions

Stop and report back (do not improvise) if:

- Any of the four decisions changed upstream of this plan (site gone,
  ruling reversed).
- A gate matches the new comment text (report which gate and which
  words — the comment-stripping asymmetry is real, see the audit's
  CORRECTNESS-09 lead).
- The 42px or neutral decision got answered elsewhere (plans 011/013) —
  coordinate instead of annotating a closed question as open.

## Maintenance notes

- These four lines are tripwires: deleting one without reading its
  pointer replays a closed review — reviewer: treat removal as a design
  change, not cleanup.
- If a fifth "deliberately not answered" appears, it gets the same shape
  (one line + pointer) in the commit that defers it.
