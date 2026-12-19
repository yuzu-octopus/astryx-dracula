# astryx-dracula

[![NPM version](https://img.shields.io/npm/v/astryx-dracula.svg)](https://www.npmjs.com/package/astryx-dracula)
[![Build Status](https://github.com/yuzu-octopus/astryx-dracula/workflows/Deploy%20showcase/badge.svg)](https://github.com/yuzu-octopus/astryx-dracula/actions)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> Pure Dracula brand theme for Astryx React sites. Dark-only tokens, syntax highlighting, and chart colors with prebuilt CSS.

Live showcase: https://yuzu-octopus.github.io/astryx-dracula/

## Features

- Dracula tokens pinned in `astryx-theme.ts` (`grep -c "pin(" astryx-theme.ts` pins) (the public props the prebuilt `theme.css` ships, `grep -c "^    --" theme.css`, plus 3 private `--_*-radius` aliases; `tokens.css` mirrors the theme's colour, spacing, radius, type and motion tokens as plain `:root` custom properties, unlayered so it beats core's layers, `grep -c "^\s*--" tokens.css` vars), dark-only. No gate asserts these counts — freshness is gated by `bun run theme:check` (theme outputs), `bun run icons:check` (`icons.mjs`) and `bun run entry:check` (Node ESM import); content is gated by `bun run audit` (palette, contrast, packaging, XLE, exports, semantics — see "What `check.ts` actually gates" in [the skill](.agents/skills/astryx-dracula/SKILL.md)).
- The spec's four palettes (Syntax, ANSI, UI, Functional). The ANSI bright row (`--dracula-ansi-bright-*`) is shelved — reserved, not for consumption (plan 013); the sanctioned bright derivations are categorical teal/indigo and the error-text lift.
- Syntax theme plus chart series and sequential ramps
- Prebuilt CSS plus runtime theme injection, or runtime injection alone for prototyping
- WCAG contrast gates enforced in CI via `bun run audit`
- JetBrains Mono fonts and Lucide icons, one runtime dependency (`lucide-react`)
- Agent skill, `llms.txt`, and copy-paste quickstart for AI-assisted adoption
- 49 themed pages in `templates/` (`ls templates/*.tsx | wc -l`), published as an Astryx integration pack and viewable live at `/astryx-dracula/#/templates`

## Installation

```bash
bun add astryx-dracula
```

## Usage

```tsx
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "astryx-dracula/tokens.css";
import "astryx-dracula/theme.css";
import { Theme } from "@astryxdesign/core/theme";
import { astryxDraculaTheme } from "astryx-dracula";

<Theme theme={astryxDraculaTheme} mode="dark">
	<App />
</Theme>;
```

Copy `fonts/` from the package into your served `public/fonts/` directory.

> [!NOTE]
> For the plain-CSS path, migrating an existing codebase, and the full token reference, see [USAGE.md](USAGE.md) and [BRAND.md](BRAND.md). AI agents should start with the skill in `.agents/skills/astryx-dracula/SKILL.md` (agent index: [AGENTS.snippet.md](AGENTS.snippet.md)).

## Project layout

```text
astryx-theme.ts   defineTheme source, single source of truth
theme.css         prebuilt output of bun run theme:build
tokens.css        plain-CSS :root mirror for any stack
icons.tsx         Lucide icon registry (runtime `lucide-react` dependency)
fonts/            JetBrains Mono woff2 files
templates/        49 themed pages (`ls templates/*.tsx | wc -l`), each with an XLE structure header naming what it renders — imports beyond the header are fine
shared/           reusable modules templates compose (29 — `ls shared/*.ts shared/*.tsx | grep -v '\.test\.' | wc -l`, test files excluded): auth-chrome, auth-chrome-config, auth-copy, chaptered-doc, chaptered-doc-config, chart-geometry, chart-hues, chart-labels, chart-legend, chart-panel-style, data-bar, format-money, gallery-image, login-demo, metric-card, metric-delta, order-desk, revenue-chart, scene-castle, scene-frame, scene-hues, scene-tile, settings-data, settings-locale, settings-locale-config, settings-rows, sparkline, sso-icons, stars
scripts/check.ts  palette, contrast, packaging, and XLE-header gates
demo/             showcase source, deployed to GitHub Pages
```

## Scripts

| Command                    | Purpose                                                                                                                                                          |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bun run audit`            | Palette, contrast, packaging, XLE, exports and semantics gates (detail: "What `check.ts` actually gates" in [the skill](.agents/skills/astryx-dracula/SKILL.md)) |
| `bun run theme:build`      | Rebuild `theme.css` from the source                                                                                                                              |
| `bun run theme:check`      | Fail if committed theme outputs are stale                                                                                                                        |
| `bun run icons:build`      | Rebuild `icons.mjs` from `icons.tsx`                                                                                                                             |
| `bun run icons:check`      | Fail if the committed `icons.mjs` is stale                                                                                                                       |
| `bun run entry:check`      | Fail if `astryx-dracula.js` is not importable by plain Node ESM                                                                                                  |
| `bun run fonts:sync`       | Copy `fonts/*.woff2` into `public/fonts/` (runs first inside `audit`)                                                                                            |
| `bun run build`            | Typecheck plus showcase build                                                                                                                                    |
| `bun fmt`                    | Format the source (Bun builtin; code extensions only, style in `bunfig.toml`)                                                                                  |
| `bun fmt --check`            | Fail if the source is not formatted                                                                                                                              |
| `bun lint --max-warnings=0`  | Lint (Bun 1.5 builtin, rules in `bunfig.toml` `[lint]`; warnings fail the gate)                                                                                 |
| `bun audit`                | Bun's builtin vulnerability scan — not this repo's `audit` script                                                                                                |
| `bunx react-doctor@0.9.23 --score` | Component health scan (currently 100/100)                                                                                                                        |

`bun audit` is a bun builtin and `bun run audit` is the kit gate. Bun's own
command runs first, so the two never collide, but a bare `bun audit` checks
dependencies and says nothing about the palette.

## Attribution & License

- **Astryx Design System**: Created by the Astryx team at Meta Platforms, Inc. under the [MIT License](https://github.com/facebook/astryx/blob/main/LICENSE). The template files in `templates/` (49 — `ls templates/*.tsx | wc -l`) are derived from Astryx's open source page templates and adapted for the Dracula brand (pure Dracula spec retokening, recharts replaced with zero-dependency inline SVGs, heroicons mapped to Lucide, XLE/XLO structural expression headers, and responsive layout hardening.)
- **Dracula Theme**: Color palette and specification by [Zeno Rocha and the Dracula Theme community](https://draculatheme.com).
- **Package & Additions**: Released under the [MIT License](LICENSE).
