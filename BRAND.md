# Astryx Styles — Brand

Pure Dracula, frozen. Dark-only: no light mode exists or is planned; every tuple pins the same hex in both slots. Source: https://draculatheme.com/contribute, https://spec.draculatheme.com/.
Source of truth is `astryx-theme.ts`. Do not add hexes; `bun run audit` enforces palette and contrast.

## Palette

| Role               | Hex     | Use                                                                    |
| ------------------ | ------- | ---------------------------------------------------------------------- |
| Background         | #282A36 | page bg                                                                |
| Current line       | #6272A4 | line highlight, subtle borders (doubles as comment)[^current-line]     |
| Selection          | #44475A | selected rows and text selection (a semantic, never an elevation step) |
| Background Light   | #343746 | cards, surfaces                                                        |
| Background Lighter | #424450 | popovers, floating elements                                            |
| Background Dark    | #21222C | shadows, on-fill text                                                  |
| Darker             | #191A21 | shadow washes only (never a surface: `--shadow-*` alpha blends)        |
| Foreground         | #F8F8F2 | primary text on dark                                                   |
| Comment            | #6272A4 | subtle borders, empty cells, disabled text[^comment]                   |
| Cyan               | #8BE9FD | info, secondary links                                                  |
| Green              | #50FA7B | positive, success                                                      |
| Orange             | #FFB86C | attention, constants (never warning)                                   |
| Pink               | #FF79C6 | flair, accent                                                          |
| Purple             | #BD93F9 | primary, links and titles unvisited                                    |
| Red                | #FF5555 | negative, error                                                        |
| Yellow             | #F1FA8C | tags, chips, warning states                                            |
| Inverted error     | #FFD5CC | pale surface for the inverted error Toast (not a spec hex)             |

[^comment]: Comment sits **between** the two WCAG floors on the scene backdrop `#21222C`: 3.36:1 clears 1.4.11's **graphical** floor and fails the **text** floor, and any `fillOpacity` below 0.9 is worse (0.85 → 2.81). So Comment is correct on an empty cell or a subtle grid line and **never** on a `<text fill>`. Scene text uses `--color-text-paragraph` (7.59:1). Do not "improve" an empty cell to `--color-separator`: its ceiling on `#21222C` is 1.73:1 at full opacity and 1.32:1 at 0.55, and a grid whose empty cells have vanished is not a grid.

[^current-line]: Upstream pins both Current Line and Comment to #6272A4. This kit follows suit for line affordances, including scrollbar thumbs in `tokens.css`. Do not "correct" one of them to #44475A.

### The spec's four palettes

`draculatheme.com/spec` publishes four palettes, and the theme draws on all of
them. Read the spec before calling a hex off-brand — `#DE5735` looks like a
stray Stone colour until you find **Functional Red** in the UI section.

| Palette    | Hexes                                                                                                                                        |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Syntax     | the twelve above                                                                                                                             |
| ANSI       | `#21222C` black, the eight base hues, and the brights `#6272A4`, `#FF6E6E`, `#69FF94`, `#FFFFA5`, `#D6ACFF`, `#FF92DF`, `#A4FFFF`, `#FFFFFF` |
| UI         | `#343746` light, `#424450` lighter, `#21222C` dark, `#191A21` darker                                                                         |
| Functional | `#DE5735`, `#A39514`, `#089108`, `#0081D6`, `#815CD6` — interactive elements, borders and indicators, never status and never editor text     |

The categorical chart set draws its teal and indigo from the ANSI brights
(`#A4FFFF`, `#D6ACFF`), which is why those two are spec values rather than
inventions. **SHELVED otherwise (plan 013, 2026-11-11): the ANSI bright row is
reserved, not for consumption.** Series 9+ has no caller (the live set peaks
at six via `CHART_HUES`; white duplicates Foreground and black duplicates
Comment, so two brights fail distinctness first), and "reach for one when a
base hue is too quiet" names no role a rule would allow. The sanctioned
derivations stay: categorical teal/indigo pins and the error-text lift
(`#FF7575`, Bright Red +5% toward Foreground) — hex pins, never a
`var(--dracula-ansi-bright-*)` read, which `scripts/check.ts` fails.

### Derived values

`scripts/check.ts` allows every hex in `@layer astryx-theme` only if it is in one
of those four palettes or named in `DERIVED_HEXES` with a reason. Anything else
fails the build and prints the hex. That gate exists because core's builder
inlines a token it derives instead of aliasing it, so any colour role the theme
does not pin keeps Stone's value — 0.7.10 shipped `#E9AF08` for warning text and
`#F77D77` for error, and the light-dark symmetry gate caught the first only
because its two branches happened to differ.

Six values are ours, each traceable to a spec value:

- `#9AA1BC` — secondary text, border-emphasized and the gray family. Comment is
  the obvious pick and fails the 4.5 floor on every surface.
- `#B0B3C4` — chart axis and caption text, one step above secondary so an axis
  reads over a grid.
- `#8C939B` — chart neutral, deliberately not a Dracula hue so a neutral series
  is not read as one.
- `#FFD5CC` — the pale inverted error surface behind the inverted Toast.
- `#FF7575` — error **text**: the ANSI Bright Red lifted 5% toward Foreground.
  Bright Red alone is 5.23:1 on the body but 4.33:1 on a surface, just under the
  4.5 floor the spec itself sets; the lift reads 5.46 and 4.52.

Pure black `#000000` is also allowed, for `on-light` and the overlay hover and
press steps; the spec never asks for black text, but a black overlay is how a
scrollbar and a pressed state darken.

Two legacy text tokens (`#8288A6`, `#4C5067`) are allowed too, contrast-gated at
their own floors rather than an AA threshold.

To add a colour, pin it in `astryx-theme.ts` against a spec value, or put it in
`DERIVED_HEXES` with the reason it exists.

## Semantic map (glimpse)

- Purple links/titles unvisited. Visited falls back to text-base, hover goes primary + underline. Users learn purple means tappable title.
- Green positive and success. Red negative and error. Yellow tags, chips, and warning states (`--color-warning` ships Yellow; Orange never carries warning). Cyan info and secondary links. Pink flair. Orange attention and constants.
- Subdue #4C5067 for separators and hairline chrome, never text (1.8:1 on the page background, 1.5:1 on cards). Not a Dracula hex; derived from the glimpse ramp for chrome hierarchy.

## Borders

`--color-border` is Comment `#6272A4`. `--color-border-emphasized` is **`#9AA1BC`**, repinned from Comment: core tone-bumps that token to ≥3:1 for form-control boundaries, but `pin()` returns a literal so that guarantee is inert here, and the old value cleared _no_ surface tier at 3:1 while the new one clears all four (5.56 / 4.60 / 3.77 / 3.57). `--color-border-control` is likewise pinned to **`#9AA1BC`**: since 0.7.18 core's field shells and checkbox/radio edges read that role, so form controls now consume `--color-border-control` at the same pinned value. Before 0.7.18 its live 0.7.2 consumers were form controls and content chrome — `Field`/`FileInput`/`NumberInput`/`InputGroupText`/`Kbd` borders, `Divider variant="strong"`, `Blockquote`'s rule, `HoverCard`'s dashed underline, `Tooltip`'s dashed underline, the checkbox/radio `Indicator`, `Calendar`'s today ring, `TreeList`'s branch lines, `ResizeHandle` and `Selector`'s focus restore. (`DropdownMenuRadioItem` read it in 0.6.3 and no longer does.) The popover tier is still a real adjacent tier for the popover surface itself. Known shortfall: the inverted surface at 2.40, which has no live consumer — recorded, not certified.

## Charts

A chart mark takes a `--color-data-*` **role token**, never a `--dracula-*` primitive, and the types enforce it — widening `ChartLegendEntry.color` and `DataBarSegment.color` from `string` to template-literal unions caught ten real violations at compile time, including eight demo bars painting `--color-success` on a data mark. Categorical series use nearest Dracula hues: blue goes comment, orange orange, purple purple (compat token only — purple means tappable, never encode data; the ban is a **module rule** enforced by `chart-hues.ts`, not token absence),
green green, pink pink, cyan cyan, red red. Teal uses ANSI bright cyan #A4FFFF and indigo
ANSI bright blue #D6ACFF; brown has no spectral match and reuses orange. Sequential ramps cover 9 families (purple, pink, red,
orange, yellow, teal, blue, shamrock, gray) with 5 lightness steps each (28/44/60/74/88),
constant hue and saturation per family.

## Code highlighting

Syntax theme (`draculaSyntax` in `astryx-theme.ts`, 14 slots per the spec Token Classification):
pink keywords/operators/tags, yellow strings, comment-gray comments, orange numbers, green functions and attributes, cyan types, purple constants, foreground variables/properties/punctuation, Background canvas. Regexps get no split (core's tokenizer emits no regexp scope); attributes/tags follow the official Dracula editors and the core `dracula` preset, not the Support bucket's Cyan.

## Status surfaces

Banners, badges, and alerts resolve status through muted tokens, never direct fills.
Each status scope redefines its muted token to the categorical tint
(`--color-background-<hue>`, 10% accent wash) with a semantic accent border.
Text on fills is always `#21222C`; spec never uses raw black. Links render accent
with underline and resolve to foreground on hover. Focus and interactive edges
use accent, not Functional Purple. `--color-functional-*` carries the spec's UI
Functional palette for interactive elements, borders and indicators — never a
status channel. **SHELVED (plan 013, 2026-11-11): reserved, not for
consumption.** The spike found no qualifying consumer — every border /
indicator / interactive-edge candidate is already owned by accent rings with
no caller asking to yield — so the five tokens stay pinned but unread, and
`scripts/check.ts` fails any new `var(--color-functional-*)` or
`var(--dracula-functional-*)` read.

## Interactions

Buttons darken on hover; destructive pairs red fill with dark text. Links render accent
underlined and resolve to foreground on hover. Focus rings use accent, not Functional
Purple: 5.9 contrast beats 3.0 on dark backgrounds, verified by keyboard screenshot.
Inputs take accent and error rings from core; table rows lift on hover. Cards, banners,
badges, and progress bars are static.

## Deliberately unset (neutral defaults)

Radii flat and crisp (5px elements, 4px inner). Everything below is a core default unless noted:

- Motion durations: neutral defaults (fast 175ms, medium 410ms).
- Spacing/size/ease scales: core defaults. Shadows, radii, and surfaces are Dracula-hued tokens above.
- One runtime dependency: `lucide-react` (icons render from it at runtime, both the theme `draculaIconRegistry` in `icons.tsx` and every template's direct imports — `bun run audit` fails when a registered glyph stops resolving to a real export). Everything else is defined here.
- Derived AA lifts (not spec hexes, same hues): secondary text #9AA1BC, muted text #8288A6, paragraph #B0B3C4. Subdue #4C5067 is chrome, below every text floor.
- Icon glyphs from Lucide in `icons.tsx` (MIT). The theme also sets icon colors (primary, secondary, disabled, accent).
- onDark: `--color-on-dark` is repinned to spec Foreground `#F8F8F2` — the spec has **no pure white**, so a `#FFFFFF` here is off-palette. The pair is **deliberately asymmetric** and should not be "fixed" into symmetry: on-dark = spec Foreground `#F8F8F2`, on-light = spec black `#000000`. `--color-tint-hover` is **`#FFFFFF` and ruled correct — do not repaint.** It looks like a second pure white next to the line above, and it is not: core only ever reads it as a `color-mix` **partner** at 5–20% (`Indicator/CheckboxIndicator.tsx:48,54,65,71`, `Indicator/RadioIndicator.tsx:48,54,62,68`, `Slider.tsx:290`, `Link.tsx:112,120,134`, `Switch.tsx:291,302`), never as a paint, and it is core's own dark value (`tokens.stylex.ts:83`, `light-dark(black, white)`). Retinting it to a Dracula grey would silently change every mix core builds and break the only thing it is for. `#FFFFFF` is not on-palette; the _token_ is.
- `--color-data-neutral`: `#8C939B`, **pinned by this theme** — since core 0.7.0 the canonical data-colour defaults live in core's `dataVars` group and a concrete theme emits only what it authors, so this value is ours to own rather than core's — and off-palette — neither a Dracula hex nor on our gray ramp, whose L60 computes to `#8A8EA8`. It stays because it reads fine on dark. The "Stone" label in an earlier line here was never an Astryx brand name: `grep -ril stone node_modules/@astryxdesign/` hits only a separate `@astryxdesign/theme-stone` package, not this value. **Open question, deliberately not answered:** the value is off-palette and we could ship a gray ramp step instead — but it is core's own default, and diverging from core on a data role buys brand purity at the cost of surprising anyone who ports a core chart. That trade is the human's.
- Tag accents: `--color-tag-<orange|pink|cyan|yellow|green|purple>`. The purple tag was **renamed from `blue`** — it always held `#BD93F9` (spec Purple) and never a blue. Dracula has no blue, so the value was right and the name was the lie. Historical trap for anyone who greps: `blue` is also the name of six _other_ tokens that genuinely are Comment (`--color-background-blue`, `-border-`, `-icon-`, `-text-`, `--color-data-categorical-blue`, `--color-data-blue-1..5`), so a repo-wide find/replace on "blue" would silently repoint all six at Purple. A name that contradicts its own value is invisible to every contrast gate, which is why this needed a ruling rather than a threshold.
- No color-scale config: HCT generation would fight the pinned hexes. No light mode, ever.

## Dims

Gap 24px, viewport 16px, content 15px vertical / 16px horizontal, widget-gap 24px, tile-row 96px, radius 5px everywhere, JetBrains Mono, type scale base 14 ratio 1.2, generated steps 12 / 14 / 17 / 20 / 24. The pinned heading tokens are compat dims, not a strict 1.2 ladder: h1 24 / h2 20 / h3 16 / h4 14 / h5 13 / h6 12, body 14, supporting 12. Astryx `Heading` sizes come from the scale roles instead, so level 3 renders the 17px `lg` step. Outer Card padding 4, nested inset 3. Touch targets 24px floor, 44 where touch matters.
