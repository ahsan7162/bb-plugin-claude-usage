# Usage plugin design system: "All clear"

The single source of truth for the Usage page's look. Every colour, size, radius and
duration in `app.tsx` and `tokens.css` comes from here.

## Theses (validated)

**Visual.** A calm monochrome page in bb's own ink and ground until something needs you:
the hero is one large Inter Variable 700 sentence ("Room for a big task.") with the window
figures below it; colour appears only as state, an amber `#F2B33D` or red `#F0524F` wash on the
window that needs attention; airy spacing (48px between groups); flat pill-shaped chips and
28px-radius tiles, no borders, no cards.

**Interaction.** Calm motion (200-300ms ease-out): the status sentence fades in when it changes;
a window that turns tight fades its wash in over 300ms with one 2px nudge, once; chips darken on
hover in 200ms. (Its "no scroll effects, nothing loops" ended with the motion amendment below.)

**Motion amendment (user, 2026-12-28):** "maintain the looks but raise the bar in animations,
scrolling, micro interactivity." At rest the page looks as it did: same layout, type, colour and
shape. What changed is how it moves:

- **Everything that changes travels.** Digits roll in their own columns, bars slide to their new
  share, rows glide to their new place, details open by height, and a control's pill slides to
  the option you pick. Nothing jumps.
- **Scrolling is part of the page.** The control bar stays; the big sentence sinks away under it
  and the page's figure takes the title's place, which is also the way back to the top. The
  breakdown's tabs stay under the bar. Sections arrive once, when they come on screen; rows rise
  in as they are scrolled up. A row that is fully on screen is always complete.
- **Pointing connects.** A day pointed at on the calendar is marked on the chart, and the other way
  round. A provider's name brings its line forward. A type of cost brings its segment forward.
- **One loop:** the dot in the "right now" chip, only while money is being spent. (Loading states
  pulse and spin while they load.)
- **Figures count up from zero once** per app start. After that they are readable at once.

**Allowed patterns:** the large status sentence, colour only as state, pill chips, the single
nudge when a window turns tight, rolling numbers, tabular figures, the activity heatmap, and
**model rank colours on model bars** (the user's amendment: the one place colour is not state, so
sessions that mix models stay readable).

**Amendment after the build (user, 2026-11-06):** "I like the colour theming of Classic and the
design of All clear." All clear keeps its layout, type, shapes and motion, but its data colour is
Classic's: the terracotta `--cu-accent` for the trend line, the terracotta heatmap steps, the
terracotta model ranks and Classic's cost-by-type colours. "Monochrome" in the visual thesis now
means the surfaces and text only. Amber and red stay as the state washes.

**Classic retired (user, 2026-11-06):** with Classic's colours moved into All clear, the Classic
layout and its style switch were removed before the first release. All clear is the only layout.

**Provider colours (user, 2026-11-06):** with more than one provider on the page, each has its
own colour: `--cu-p-claude` (the terracotta accent), `--cu-p-codex` `#10A37F`, `--cu-p-gemini`
`#4C8DF6`, `--cu-p-other` (ink at 55%). The daily chart draws one line per provider with a legend,
and every model bar, dot and share line uses its provider's colour, at 100%, 62% and 38% for the
provider's first, second and later models. With one provider, models keep `--cu-m0..m3`.

**Amendments at the design-system gate (user):** the window tiles keep the classic projection
line ("On pace to use 26% before it resets") and the Session tile keeps the block cost; model
bars keep `--cu-m0..m3`. (All clear first shipped as an opt-in style next to Classic; see "Classic retired".)

**Mode:** redesign of the page's visual layer, inside bb's rules: the ground, ink, muted text
and overlay colours stay bb's tokens, so the page follows the user's bb theme (light and dark).

## Where it lives

`tokens.css` holds the base tokens at `:root` and the layout tokens and rules under `.cu-ac`, which
the page root always carries.

## Colour

| Token | Value | Use |
|---|---|---|
| ground | bb `--background` | page |
| ink | bb `--foreground` | all text and data ink: the trend line, bars, heatmap |
| muted ink | bb `--muted-foreground` | labels, meta lines |
| `--cu-tile` | `color-mix(in oklab, var(--foreground) 5%, transparent)` | a calm tile or row |
| `--cu-tile-hover` | `color-mix(in oklab, var(--foreground) 9%, transparent)` | hovered row or chip |
| `--cu-tight` | `#F2B33D` | state: a window that is tight |
| `--cu-out` | `#F0524F` | state: a window that runs out before it resets |
| `--cu-tight-wash`, `--cu-out-wash` | state at 22% over transparent | tile wash |
| `--cu-tight-ink`, `--cu-out-ink` | amber 45% / red 70% mixed with bb ink | state-coloured text on the plain ground only |
| `--cu-m0` to `--cu-m3` | the classic terracotta rank steps | model bars (allowed exception) |
| `--cu-line` | `--cu-accent` (terracotta) | the trend line and its area |
| `--cu-h0` to `--cu-h4` | Classic's terracotta steps | heatmap, empty to full |

Data is drawn in Classic's terracotta palette; surfaces and text stay monochrome; amber and red mark state.

### Measured contrast (bb dark `#060606` / bb light `#f5f5f3`)

| Pair | Dark | Light |
|---|---|---|
| ink on ground | 18.1:1 | 15.6:1 |
| muted ink on ground | 7.8:1 | 6.9:1 |
| ink on a tile | 16.7:1 | 14.1:1 |
| ink on the tight wash | 12.1:1 | 13.8:1 |
| ink on the out wash | 14.3:1 | 12.1:1 |
| tight ink on ground | 14.6:1 | 5.9:1 |
| out ink on ground | 8.5:1 | 5.3:1 |

## Type

bb's own faces only: **Inter Variable** (chosen because it is bb's UI face: the page reads as part
of bb, and its tabular figures keep columns of numbers still while they roll) and **JetBrains Mono**
(model names and session ids only, because they are identifiers).

| Step | Size / line | Weight | Tracking | Use |
|---|---|---|---|---|
| status | 52px / 1.05 (36px under 768px) | 700 | -0.03em | the hero sentence |
| figure | 40px / 1 | 700 | -0.03em | window % left, the spend total |
| title | 15px / 1.4 | 600 | 0 | section titles |
| body | 14px / 1.5 | 400 | 0 | rows, verdicts |
| meta | 12px / 1.4 | 400 | 0 | resets in, labels |

All figures use `font-variant-numeric: tabular-nums`.

## Space

4px base. Scale: 4, 8, 12, 16, 24, 32, 48, 64. Groups are 48px apart; items inside a group
12 to 16px; a tile pads 24px.

## Shape and depth

| Token | Value | Use |
|---|---|---|
| `--cu-r-tile` | 28px | window tiles, the spend panel |
| `--cu-r-row` | 16px | list rows, expanded details |
| pill | 9999px | chips, segmented controls, the provider button, the search field |

No borders and no shadows on the page. Overlays (the provider menu, the chart tooltip) keep bb's
popover surface and shadow, because they float above the page.

## Motion

The curve is `cubic-bezier(0.2, 0, 0, 1)` (`--cu-move-ease`) wherever something travels, ease-out for fades.

| Token | Value | Use |
|---|---|---|
| `--cu-hover` / `--cu-chip` | 200ms | hover on chips, tiles, rows; dimming; the reset line turning to the exact time |
| `--cu-cross` | 90ms | chart crosshair |
| `--cu-fold` | 260ms | row details opening and closing, the chevron |
| `--cu-tab` | 260ms, 32px | a tab's content, from the side its tab is on |
| `--cu-calm` | 300ms | state wash, a figure changing unit; the 2px nudge of a window turning tight, once |
| `--cu-in` | 420ms, 14px, 45ms apart | tiles, chips and figures arriving |
| `--cu-move` | 420ms | bars, trend line reshape |
| `--cu-roll` | 620ms, 18ms per column | digits |
| `--cu-draw` | 900ms | trend line drawing in when the days change |
| `--cu-menu-in` / `--cu-menu-out` | 160ms / 120ms | provider menu |
| control pill | 220ms leading edge, 380ms trailing edge | segmented controls |
| rows gliding | 380ms, 240px at most | sort, search, measure, range |

Scroll-linked (no duration, they follow the scroll): sentence out over 20 to 170px, title to figure
over 110 to 190px, a row in over its first 52px, its bar by 76px. Where the browser has no scroll
timelines, the title stays and rows are simply there.

Under `prefers-reduced-motion: reduce` all of it is instant. The title still gives way to the
figure, without moving.

## Components

- **Window tile**: 28px radius, `--cu-tile` ground, or the state wash; label (meta), figure,
  verdict (body), projection line (meta), block cost on the Session tile (meta), "Resets in" (meta). Text on a wash stays bb ink: red ink on the red wash is
  4.1:1 in the light theme, under 4.5.
- **Chip**: pill, `--cu-tile` ground, body text, `--cu-tile-hover` on hover. Today and this week set
  the range, the top model filters the page; the burn rate is a plain chip with the live dot.
- **Bar**: the header, stuck to the top while it fits on one row (a narrow pane scrolls it away and
  keeps only the breakdown's tabs). bb's ground, a 12px soft edge below, no line.
- **Segmented control**: pill track in `--cu-tile`, the selected option a pill in bb's ground with ink.
- **Row**: 16px radius, transparent, `--cu-tile` on hover and while open; 4px between rows.
- **States** on every control: default, hover (`--cu-tile-hover`), focus (bb's ring), active
  (`scale(0.96)`), disabled (50% opacity).
