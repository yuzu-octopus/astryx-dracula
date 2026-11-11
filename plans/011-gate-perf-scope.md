# Plan 011: Stop rescanning the tree per gate and scope the toolchain at authorship

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat a0ceb6a..HEAD -- scripts/check.ts tsconfig.json biome.json vite.config.ts package.json`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P3
- **Effort**: M
- **Risk**: MED (touches the release gate plumbing + toolchain scope)
- **Depends on**: none (pairs with plan 006's checklist — if 006's optional
  `verify` DAG lands first, build on it instead of duplicating it)
- **Category**: perf
- **Planned at**: commit `a0ceb6a`

## Why this matters

Two compounding costs, one structural and one scoped. `scripts/check.ts`
(1,622 lines) re-reads the same ~100 files once per gate section —
variant/weight gates (`:725-726`), XLE (`:927-929`), link gates
(`:1172-1174`), divider density (`:1241-1242`), data-token fallbacks
(`:1467-1468`), plus three more `theme.css`/`tokens.css` reads
(`:1507-1508,1556,1603-1606`) — so every `bun run audit` pays 6–8 full
sequential tree scans and gate latency grows linearly with template
count. Separately, the toolchain walks files it never authors:
`tsconfig.json:12` includes `**/*` with no exclude (vendored trees,
build outputs), `biome.json` includes `**` with a short ignore list,
`vite.config.ts:36` does a synchronous `readdirSync` of core `src` at
config load, and `check.ts:4` does `import * as lucideReact` (the whole
icon set) to validate ~30 registry entries. Neither changes what the
gates assert — both change how long asserting takes and how local
feedback feels.

## Current state

- `scripts/check.ts` gate inventory (re-read the section heads live —
  the file documents itself aggressively): palette purity, light-dark
  symmetry, contrast floors, ring floor, pin provenance, source lint,
  XLE drift, link/verb/divider discipline, exports parity, version
  badges, page counts, internal links, chart vocab, syntax mirror,
  colour parity, display-type reachability. Shared mutable `failed` flag;
  interleaved helpers (`findTagEnd`, `stripComments`, `layerSpans`);
  per-match `line = (i) => src.slice(0, i).split("\n").length` at
  `:727,1007,1064,1176,1483` (quadratic line-number computation — fold
  this into the same refactor: one newline-offset table per file, binary
  search for `m.index`).
- `tsconfig.json:12`: `"include": ["**/*.ts", "**/*.tsx"]`, no
  `exclude`. `biome.json:9-18`: `**` minus dist/node_modules/build
  outputs. `vite.config.ts:19-38`: `CORE_SRC` + `NOT_COMPONENTS` +
  synchronous `readdirSync` feeding `ASTRYX_COMPONENT_COUNT`.
  `check.ts:4`: `import * as lucideReact from "lucide-react"`.
- `package.json:103,113`: `audit` is `fonts:sync && check.ts`;
  `prepublishOnly` runs `bun audit` twice plus theme/icons/entry/check/
  lint/doctor with no cache. Plan 006's optional `verify` DAG is the
  prose-level version of half of this plan — coordinate.
- Output contract: gate stdout strings (`PASS ...`, `REVIEW ...`,
  `kit checks PASS`) are depended on by docs and by humans grepping CI.
  Byte-identical stdout on the green tree is the refactor's acceptance
  bar. `theme:check`'s byte-compare of `theme.css` is unaffected (it
  rebuilds independently).

## Commands you will need

| Purpose   | Command                        | Expected on success              |
|-----------|--------------------------------|----------------------------------|
| Baseline  | `time bun run audit` (before)  | record wall time                 |
| Gates     | `bun run audit` (after)        | `kit checks PASS` + identical stdout |
| Typecheck | `bun check`                    | exit 0, no errors                |
| Lint      | `bun run lint`                 | exit 0, no diagnostics           |
| Build     | `bun check && vite build`      | clean build                      |

## Scope

**In scope**: `scripts/check.ts` (file-cache + reporter refactor, line
table); `tsconfig.json` + `biome.json` (excludes); `vite.config.ts`
(component count off the synchronous path); `check.ts:4` (lazy icon map);
optionally the `verify` DAG if plan 006 did not take it.

**Out of scope**: splitting `check.ts` by gate family (DEBT-01 full split
is deliberately NOT this plan — cache first, split only if the cache
lands clean and someone still wants it); any gate's pass/fail semantics;
stdout strings; theme outputs; ` fonts:sync` behavior (PERF-04's
single-copy question is NOT this plan).

## Git workflow

- Branch: `advisor/011-gate-cache-scope`
- Commit per step (cache, line table, excludes, vite/icon, verify-dag);
  message style matches `git log --oneline` (imperative).
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Record the baseline and capture stdout

`time bun run audit` on the green tree — record wall time.
`bun run audit > /tmp/audit-before.txt 2>&1` (outside the repo — the
rule is writes stay in cwd or `/tmp`). This file is the acceptance bar.

### Step 2: Single file-cache + shared reporter

Load each lint file and `theme.css`/`tokens.css` ONCE up front into a
map; pass strings into the per-gate sections. Keep gate order and every
stdout string identical. Keep the shared mutable `failed` flag shape
(reviewers know it) — this step changes plumbing, not semantics.

**Verify**: `diff <(bun run audit 2>&1) /tmp/audit-before.txt` →
identical (modulo wall-time lines if any). `bun run audit` → PASS.

### Step 3: Line-offset table

Replace the five `src.slice(0, i).split("\n").length` closures with one
newline-offset table per file + binary search. Line numbers feed messages
only, never pass/fail — but verify by diffing stdout again (a wrong
table shifts every reported line).

**Verify**: stdout diff identical; spot-check one reported line number
against the file.

### Step 4: Scope the toolchain

- `tsconfig.json`: add `exclude: ["node_modules", "dist", "theme outputs
  if matched by include"]` — missed-file risk must be visible on first
  run (`bun check` output diffed by eye against pre-change).
- `biome.json`: extend `files.includes` ignores to generated + vendor
  paths (keep the tracked-output ignores; they are load-bearing for the
  freshness gates per `USAGE.md:182-185`).
- `vite.config.ts`: move the component count off the synchronous config
  path (lazy/cache — keep the `ASTRYX_COMPONENT_COUNT` contract and the
  `NOT_COMPONENTS` set byte-identical).
- `check.ts:4`: lazy-load the icon map (import only what validates the
  ~30 registry entries) — keep the "every glyph resolves" gate semantics.

**Verify**: `bun check`, `bun run lint`, `vite build` all green;
`time` shows improvement (record it — no hard bar, but report the
delta; if any step is SLOWER, revert that step).

### Step 5: Optional verify DAG (coordinate with plan 006)

If plan 006 did not introduce it: single `verify` script running
fonts-sync → icons → theme → check → types → lint once, and point
`prepublishOnly` at it (same gate set, each run once — the duplicate
`bun audit` goes only if Step-2/3 stdout stays identical without it).

## Test plan

No new suites (plan 002 covers helpers; this plan changes no helper
semantics). Verification is stdout-identity + wall-time delta + the full
gate chain. If stdout differs by anything but timing, the refactor is
wrong — revert the step.

## Done criteria

Machine-checkable. ALL must hold:

- [ ] `bun run audit` stdout is byte-identical to `/tmp/audit-before.txt` (modulo timing)
- [ ] Wall time is lower than baseline (report the delta; any slower step reverted)
- [ ] `bun check`, `bun run lint`, `bun run fmt:check`, `vite build` all exit 0
- [ ] `tsconfig`/`biome` excludes change no diagnostic outcome (green before = green after)
- [ ] No files outside the in-scope list are modified (`git status`)
- [ ] `plans/README.md` status row updated

## STOP conditions

Stop and report back (do not improvise) if:

- Stdout differs beyond timing after any step (revert the step, report).
- An exclude hides a file a gate or typecheck needs (restore, narrow).
- The icon lazy-load changes which glyphs resolve (semantics change —
  revert).
- Plan 006's `verify` DAG conflicts (build on it, do not duplicate it).

## Maintenance notes

- The stdout-identity bar is the precedent: future `check.ts` refactors
  (including the full DEBT-01 family split, still open) reuse it.
- Wall-time baseline and delta go in the commit message — the next perf
  pass needs the number.
- `fonts/` vs `public/fonts` duplication (PERF-04) and the eager
  `LAZY_PAGES` map (PERF-03) were accepted as normal tradeoffs in review
  and are NOT in this plan — do not expand scope to them.
