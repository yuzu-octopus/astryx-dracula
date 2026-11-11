# Plan 003: Reconcile every hand-written count and the pack-rules import list with the tree

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat a0ceb6a..HEAD -- README.md USAGE.md AGENTS.md AGENTS.snippet.md .agents/skills/astryx-dracula/SKILL.md`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: docs
- **Planned at**: commit `a0ceb6a`

## Why this matters

Five documents disagree about what the package contains, and the audit
proved each claim against the tree. `AGENTS.snippet.md:7` says "45
templates available" while `templates/*.tsx` holds 48. `README.md:58`
says shared/ is 23 files while the glob shows 26 entries. The pack-rules
lists in `USAGE.md:84-85` and `SKILL.md:68-69` name 18 shared modules while
`package.json` exports 26 specifiers — so 8 shipped modules
(`auth-chrome`, `chart-legend`, `data-bar`, `format-money`,
`metric-card`, `order-desk`, `scene-frame`, `stars`) read as unofficial and
consumers hand-roll around them. `README.md:83` still says "(46)" for a 48
file directory. A consumer or agent scaffolding against the wrong
inventory files missing-page reports and forked patterns the exports gate
was built to prevent.

## Current state

Ground truth, verified by glob during the audit (re-verify in Step 1 —
the tree may have moved):
- `templates/*.tsx`: 48 pages; `templates/*.template.mjs`: 48 specs.
- `shared/`: 26 entries on disk (`order-desk.tsx`,
  `chaptered-doc-config.ts`, `scene-castle.tsx`, `revenue-chart.tsx`,
  `auth-chrome-config.ts`, `auth-chrome.tsx`, `settings-rows.tsx`,
  `settings-data.ts`, `chaptered-doc.tsx`, `chart-hues.ts`,
  `chart-legend.tsx`, `data-bar.tsx`, `stars.tsx`, `sparkline.tsx`,
  `scene-tile.tsx`, `sso-icons.tsx`, `gallery-image.ts`, `scene-hues.ts`,
  `scene-frame.tsx`, `metric-card.tsx`, `metric-delta.tsx`,
  `login-demo.ts`, `chart-panel-style.ts`, `format-money.ts`,
  `auth-copy.ts`, `chart-labels.tsx`).
- `package.json` `exports` maps 26 `./shared/*` specifiers — the exports
  map is the authority, not the prose lists.
- Stale claims: `AGENTS.snippet.md:7` ("45 templates available");
  `AGENTS.md:106` ("drift was found in all 45 of them" — history prose,
  keep past-tense with version pin); `SKILL.md:243` ("in 45 templates the
  array drifted twice"), `SKILL.md:312` ("audit of all 45 templates found
  drift"); `README.md:83` ("(46)"); `README.md:21,57` and `USAGE.md:76`
  and `SKILL.md:59` already say 48 (correct — cite the command instead).
- Pack-rules lists to extend: `USAGE.md:84-85` and the matching list at
  `SKILL.md:68-69` (18 modules; the 8 missing are named above).
- Repo convention (`USAGE.md:167`): counts in docs are cited with the
  command that produces them; a bare numeral gets replaced with its
  command. History sentences stay past-tense with a version pin.

## Commands you will need

| Purpose   | Command                        | Expected on success              |
|-----------|--------------------------------|----------------------------------|
| Count     | `ls templates/*.tsx \| wc -l`  | 48 (or the live number — use it) |
| Count     | `ls shared/ \| wc -l`          | live number — use it             |
| Exports   | `bun -e 'const j=await Bun.file("package.json").json(); console.log(Object.keys(j.exports).filter(k=>k.startsWith("./shared")).join(" "))'` | the authority list |
| Gates     | `bun run audit`                | `kit checks PASS`, exit 0        |
| Format    | `bun run fmt:check`            | Markdown untouched (fmt skips `.md`) |

## Scope

**In scope**: `README.md`, `USAGE.md`, `AGENTS.md`, `AGENTS.snippet.md`,
`.agents/skills/astryx-dracula/SKILL.md` — prose claims only.

**Out of scope**: any gate change (`scripts/check.ts` untouched); version
badges (already gated); `public/llms.txt` (correct by omission — no
counts); template or shared source.

## Git workflow

- Branch: `advisor/003-docs-counts`
- Commit per document or logical unit; message style matches
  `git log --oneline` (imperative, e.g. `Cite the template count instead of writing 45`).
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Re-derive ground truth

Run the three count commands. If `templates/*.tsx` is not 48, `shared/`
is not 26, or the exports list differs from the 26 specifiers above, STOP
(the tree moved — report the live numbers, do not extrapolate this plan).

### Step 2: Fix the template counts

- `AGENTS.snippet.md:7` — replace the bare `45` with the cited count
  command form used elsewhere (see `README.md:13` for the `grep -c` idiom).
- `README.md:83` — replace `(46)` with the cited count or its dated scope.
- `AGENTS.md:106`, `SKILL.md:243`, `SKILL.md:312` — these are history
  sentences; keep past-tense and pin the version they describe
  (the 45-template era), so they read as history, not inventory.
- `README.md:21,57`, `USAGE.md:76`, `SKILL.md:59` — already 48; convert
  any bare numeral to the cited-command form per `USAGE.md:167`.

**Verify**: `rg -n "\b45 templates\b|\b46\)|23 files" README.md USAGE.md AGENTS.md AGENTS.snippet.md .agents/skills/astryx-dracula/SKILL.md` → no matches outside explicitly dated history sentences.

### Step 3: Fix the shared inventory and pack lists

- `README.md:58` — replace `23 files` with the cited command
  (`ls shared | wc -l` idiom).
- `USAGE.md:84-85` and `SKILL.md:68-69` — extend both 18-module lists to
  the full exports-map list (or state the exclusion rule if one exists —
  if the 8 unlisted modules are intentionally internal, say so once in
  both places; the audit found no such rule, so default to listing all
  26). Verify the final list against the Step-1 exports command
  key-for-key.

**Verify**: every `./shared/*` key in `package.json` exports appears in
both pack-rules lists (or in a stated exclusion rule).

### Step 4: Gates

`bun run audit` → `kit checks PASS`. Markdown is not formatted by either
tool, so no `fmt` step applies.

## Test plan

Docs-only: the verification is grep-negative (Step 2) plus key-for-key
exports coverage (Step 3) plus the unchanged gate suite.

## Done criteria

Machine-checkable. ALL must hold:

- [ ] No bare `45`/`46` template counts or `23` shared counts outside dated history sentences
- [ ] Both pack-rules lists cover all 26 exports keys (or cite the exclusion rule)
- [ ] `bun run audit` exits 0 with `kit checks PASS`
- [ ] No files outside the in-scope list are modified (`git status`)
- [ ] `plans/README.md` status row updated

## STOP conditions

Stop and report back (do not improvise) if:

- Step-1 numbers differ from this plan's (tree moved).
- The 8 unlisted modules turn out to be intentionally internal (a rule the
  audit missed) — report the rule instead of listing them.
- Any count the docs cite comes from a command that no longer exists.

## Maintenance notes

- The repo convention is cited commands, not numerals — any future bare
  count is a docs bug by that rule.
- If a 27th shared module lands, the exports gate forces the map entry;
  this plan's lists must be extended in the same commit (reviewer: check
  for this).
- Follow-up explicitly deferred: release-checklist truth is plan 005;
  gate-summary narrowing is plan 007.
