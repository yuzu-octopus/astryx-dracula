# Plan 007: Guard messaging-shell user lookups with the file's own fallback idiom

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat a0ceb6a..HEAD -- templates/messaging-shell.tsx 'templates/*.test.*' 'shared/*.test.*'`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: plans/002-test-baseline.md
- **Category**: bug
- **Planned at**: commit `a0ceb6a`

## Why this matters

`messaging-shell.tsx` reads `USERS[dm.userId].name` and
`USERS[reply.userId].name` with no existence check in at least six sites,
so one DM or thread reply referencing an unknown user id throws during
render and unmounts the whole shell. Fixture data is consistent today, so
this is latent — but the file already knows lookups can miss:
`MESSAGES_BY_CHANNEL[selectedChannel.id] ?? []` sits a few lines below
the unguarded filter. The fix applies the file's own idiom to its user
lookups. Also folded in: the SEC-01 LOW lead (payment-template
autocomplete hardening) rides here as a second commit because it is the
same shape — a small attribute-only hardening with no visual change.

## Current state

- Map: `templates/messaging-shell.tsx:143-148` —
  `const USERS: Record<string, User> = { mira, devon, sasha, you }`
  with `interface User { name: string }` at `:139-141`.
- Unguarded sites (verified by grep; re-check in Step 1 — there are at
  least six):
  - `:444` — `USERS[dm.userId].name.toLowerCase().includes(...)` in
    `visibleDms` filter
  - `:337,339` — `ThreadMessage`: `USERS[reply.userId].name` twice
    (avatar + bubble name)
  - `:383` — `const user = USERS[message.userId]` (checked — line 383
    assigns without fallback; confirm whether downstream uses are
    guarded before changing)
  - `:553,558` — DM list item label + avatar
  - `:652,655` — `THREAD[0]` / `THREAD.slice(1)` replies (same
    `ThreadMessage` path)
- The file's own idiom: `MESSAGES_BY_CHANNEL[selectedChannel.id] ?? []`
  (near `:446`). Copy it, not a new pattern.
- SEC-01 site: `templates/payment-form.tsx:711-778` — Card Number, CVC,
  Name on Card `TextInput`s carry no `autoComplete`/`inputMode`.
  Static showcase, no submission path — hardening for downstream
  copy-paste, zero visual change.
- Repo conventions: fallback name should read as data ("Unknown" or the
  fixture's voice — match surrounding fixture naming, do not invent a
  person); plan 002 pins the miss path first.

## Commands you will need

| Purpose   | Command                        | Expected on success              |
|-----------|--------------------------------|----------------------------------|
| Tests     | `bun test templates/ shared/` | all pass                         |
| Typecheck | `bun check`                    | exit 0, no errors                |
| Lint      | `bun run lint`                 | exit 0, no diagnostics           |
| Format    | `bun run fmt:check`            | all formatted                    |
| Gates     | `bun run audit`                | `kit checks PASS`, exit 0        |

## Scope

**In scope**: `templates/messaging-shell.tsx` (user lookups only);
`templates/payment-form.tsx:711-778` (three inputs' attributes only);
regression cases in plan 002's suites.

**Out of scope**: channel/message lookup changes (already guarded);
`USERS` map contents (no new fixture users); any visual or copy change;
`ThreadMessage` layout; payment-form validation or submission.

## Git workflow

- Branch: `advisor/007-messaging-fallback`
- Two commits: 1) messaging fallback, 2) payment autocomplete attributes.
  Message style matches `git log --oneline` (imperative).
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Run plan 002 first, enumerate every site

If plan 002 is not DONE, STOP. Then re-grep `USERS\[` in
`messaging-shell.tsx` and list every hit with its line. The plan names
six-plus; if the live count differs, reconcile before editing (a new
site is in scope, a missing site means the file moved — STOP on the
latter).

### Step 2: Apply the fallback

- Resolve the user once per site with `??` fallback, e.g.
  `const user = USERS[dm.userId] ?? { name: "Unknown" }` — match the
  file's fixture voice if it has one for unknown senders, else
  `"Unknown"`. Known users render exactly as today (fallback only
  triggers on misses that crash today).
- Cover `visibleDms`, `ThreadMessage` (avatar + name), the `:383`
  assignment (after confirming downstream use), and the DM list sites.
- Confirm `THREAD[0]` direct index is safe or guard it with the same
  idiom if the fixture could thin (read-only check — do not restructure
  the thread rendering).

**Verify**: `bun test` → pass, including an unknown-user DM + reply case
that renders the fallback instead of throwing. `bun check` → exit 0.

### Step 3: Payment autocomplete attributes (SEC-01)

Add the appropriate card autocomplete tokens and numeric input modes to
the three inputs at `payment-form.tsx:711-778`. Attribute-only; confirm
no `check.ts` gate or snapshot depends on their absence
(`bun run audit` in Step 4 covers this).

**Verify**: attributes present; `bun run audit` → `kit checks PASS`.

### Step 4: Full gates

`bun run lint` → no diagnostics. `bun run fmt:check` → all formatted.
`bun check && vite build` → clean.

## Test plan

Plan 002 pins the throw-today behavior; this plan converts the pinned
cases to fallback cases: unknown DM user renders the fallback name in
the list and survives filtering; unknown reply author renders fallback
avatar name + bubble; known users byte-identical. Payment attributes:
assert presence by grep (no behavior to execute).

## Done criteria

Machine-checkable. ALL must hold:

- [ ] `rg -n "USERS\[[a-z.]+\]\.name" templates/messaging-shell.tsx` → no direct unguarded `.name` access remains (every site resolves with `??` first)
- [ ] Unknown-user DM + reply render fallback text instead of throwing (test)
- [ ] Three payment inputs carry autocomplete/inputmode attributes
- [ ] `bun test`, `bun check`, `bun run lint`, `bun run fmt:check`, `bun run audit` all exit 0
- [ ] No files outside the in-scope list are modified (`git status`)
- [ ] `plans/README.md` status row updated

## STOP conditions

Stop and report back (do not improvise) if:

- Plan 002 is not DONE.
- The live `USERS[` hit list differs structurally (fewer sites because
  the file was refactored — do not chase the old lines).
- The fallback name choice affects a gate (XLE, link-label, or card-label
  matching on names) — report which gate.
- Payment attributes trip any gate (report it; do not edit the gate).

## Maintenance notes

- New fixture users must be added to `USERS` AND covered by the miss-path
  test — reviewer: the test fails loudly if the map thins.
- The `?? []` / `??` idiom is the file's contract for fallible lookups —
  any new `Record` index in this template follows it.
- Follow-up explicitly deferred: kanban/table/editor probes are plan 008.
