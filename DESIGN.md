# Design

The AMS & SON billing app. Written from the built interface, not ahead of it.

## The world

The shop's own slip book, continued on a phone: warm paper, warm near-black
ink, printed rules, and figures that line up column to column. The world
contributes four things and no more - type, palette, density, and one signature
move. It never supplies the layout, the navigation, or the controls, which stay
the standard web ones a phone user already knows. There is deliberately no
ruled-ledger texture, no paper grain, and no table dressed up as a printed
form; those would be a costume over a working screen.

Light, and not by category habit. The screen is read standing at a market
counter in Coimbatore daylight, where a dark UI loses.

## Signature move

**The foot rule.** The running total sits in a sticky bar at the bottom of the
entry screen, under a double rule - the mark an accountant puts beneath a final
sum. It is the one place the eye lands while rows are being typed, it stays in
thumb reach, and the Send button lives beside it. `.rule-double` in
`globals.css` is the whole implementation: a hairline border plus a tight
offset shadow.

## Colour

Tokens live in `src/app/globals.css` under `@theme`. Strategy is Restrained:
warm neutrals carry the surface, the shell takes one committed ink field, and
colour does real jobs only.

| Token | Value | Job |
| --- | --- | --- |
| `paper` | `#faf9f5` | Page ground. Warm, a shade off white, stopping short of cream. |
| `surface` | `#ffffff` | Panels and rows. |
| `sunk` | `#f2f0e9` | Toolbars, segmented controls, disabled fields. |
| `rule` | `#e4e0d4` | Hairline separators. |
| `rule-firm` | `#cfc9b8` | Input borders, the double rule. |
| `ink` | `#17150f` | Body text, and the top bar's field. |
| `ink-2` | `#4b4639` | Secondary text. |
| `ink-3` | `#6f6957` | Labels, hints, placeholders. |
| `accent` | `#1f3a6e` | Pen ink. Primary actions, links, selection, focus. |
| `accent-deep` | `#152a53` | Pressed and hover. |
| `accent-tint` | `#e9eef7` | Selection and row hover. |
| `ok` / `ok-tint` | `#1b6b45` / `#e3f0e9` | Delivered. Green means this and nothing else; it is not the brand. |
| `warn` / `warn-tint` | `#8a5a00` / `#faefd9` | Configuration not finished. |
| `bad` / `bad-tint` | `#9e2121` / `#fae9e6` | Failures, destructive controls. |

Secondary text is tinted from the paper's own warmth. Never grey.

## Type

One family, Geist, at a fixed rem scale - product UI is read at a consistent
distance and fluid headings only wobble.

- Page title: `text-xl` on phones, `text-2xl` from `sm`, `tracking-[-0.02em]`.
- Section label: `text-[0.8125rem]`, semibold, uppercase, `tracking-[0.07em]`.
- Field label: `text-[0.6875rem]`, semibold, uppercase, `tracking-[0.08em]`, `ink-3`.
- Body and inputs: `text-sm`, raised to `text-base` under `sm` so iOS does not zoom a focused field.
- The total: `text-[2rem]`, bold, `tracking-[-0.03em]`.

**Every figure gets `.figures`** - `tabular-nums lining-nums`. Amounts, weights,
rates, bill numbers, dates, phone numbers, the keypad. This is what makes the
columns read as a ledger, and it is the single easiest thing to forget.

## Shape, depth, spacing

- One radius, `--radius-slip` at `0.375rem`. Printed boxes, not soft cards.
- One shadow, `0 1px 2px rgb(23 21 15 / 0.05)`. It has an offset and a blur; a zero-offset coloured halo is decoration, not depth.
- Panels are `Slip`. Never nest one inside another.
- Controls are 44px tall (`h-11`); the keypad is 64px.

## Components

`src/components/ui.tsx` holds `Slip`, `Field`, `inputClass`, `Button`, `Note`,
`StatusPill`, `Skeleton` and `EmptyState`. Every interactive one carries
default, hover, focus, active, disabled and loading.

- `Button` variants: `primary` (pen ink), `send` (ok green, for WhatsApp only), `secondary`, `ghost`, `danger`.
- `Note` is a full border plus a tint plus a leading icon. Never a coloured bar down one side.
- Loading shows a `Skeleton` in the shape of what is coming, not a spinner in empty space.

Icons are drawn in `src/components/icons.tsx`, one 24 grid, 1.75 stroke. No
emoji and no unicode glyphs standing in for an icon.

## Motion

One curve, `--ease-settle`, and 150-220ms. Two authored moments only:

- A row the user just added slides in (`animate-slip-in`, and only that row - the initial rows do not animate).
- A refused passcode shakes once (`animate-refuse`).

State feedback - notes appearing, the bill image fading in - is allowed because
it reports a change. Everything else is a colour or border transition.
`prefers-reduced-motion` flattens all of it.

## Two disciplines worth keeping

- **A change stays lit until it is dealt with.** A bill whose WhatsApp send failed keeps a tinted row in history and a named reason on its detail page. It does not quietly return to looking normal.
- **Conflict is marked without colour.** When a typed Amount disagrees with rate x kg, the row prints `set - rate x kg = 9,840` beneath it. Colour-blind safe, and it survives a photocopy.

## Browser surfaces

`globals.css` themes the parts nobody draws: text selection, the caret,
`accent-color`, the scrollbar, the focus ring, link underline offset, and the
date control's indicator. These ship with defaults belonging to no design
system, and theming them is the cheapest signal a page was built rather than
assembled.

## The printed bill

`AMSBillingBE/src/services/billImage.js` renders the PNG the customer receives,
and shares this palette: ink band, warm rules, warm zebra, total in pen ink.
The screen and the artifact have to agree. Its columns are the paper slip's own
order - Rate, Particulars, K.g, Amount - and that order is not ours to change.
