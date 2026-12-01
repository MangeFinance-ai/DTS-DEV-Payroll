# Payroll design

26 November 2026. The visual and interaction rules for the payroll screens in MFIN (`/mfin/payroll/*`). It covers presentation only. It never changes what a screen does, what it reads, or who may see it.

**Scope.** Payroll Home, Run payroll, Pay runs, Taxes and statutory, Post to ledger, and the shared pieces they use. Not covered: the MFIN Dashboard and every other MFIN screen, the Administration product, the payslip PDF layout (the owner's sample is fixed), and anything under `src/features/mfin/vendor/`.

## 1. Principles

1. **Presentation only.** A design change must leave every function call, privilege check, status rule and error state as it was. If a change needs a logic change, it is not a design change; it goes through the enhancement documents.
2. **Simple for anyone.** One idea per block, plain words, the next action visible. A person who runs payroll once a month should not have to learn the screen.
3. **Tokens, never colours.** Every colour comes from a `--dt-*` token. Light, dark and the organization theme then work without extra code. No hex value in a payroll component.
4. **Text beside the symbol, not under it.** A symbol is a marker, not a poster. It sits next to the words it explains and is sized to the text.
5. **Fit the screen.** Four summary tiles share one row on a desktop, two on a tablet, one on a phone. Nothing scrolls sideways.
6. **Never hide a failure.** A failed read shows an error with Retry, never an empty or zero state.
7. **Do not widen access to look complete.** A screen that looks emptier than a mock stays empty. No tab or button appears without its database row and privilege check.

## 2. The summary tile (changed)

The tile in the Post to ledger strip (Posted, Excluded, Reversed, Not posted) put a 48 px icon on its own line above the label and the figure. Each tile was about 165 px tall (estimated from its classes) and left the figure small.

| | Before (`MetricCard`) | After (`PayrollStat`) |
|---|---|---|
| Icon position | Above the text, on its own line | Beside the text, on the left |
| Icon well | 48 px, icon 22 px | 36 px, icon 17 px |
| Card padding | 20 px all round | 16 px across, 14 px down |
| Label | 14 px | 12 px, medium weight, wraps instead of cutting |
| Figure | 24 px bold, below the icon | 20 px bold, directly under its label |
| Hint | Under everything | Under both columns, 12 px |
| Height of a tile with no hint (estimate from the classes, not measured) | about 165 px | about 70 px |

```
Before                          After
┌──────────────┐                ┌──────────────────────┐
│  ( icon )    │                │ (icon)  Posted       │
│              │                │         0            │
│  Posted      │                └──────────────────────┘
│  0           │
└──────────────┘
```

**Behaviour that did not change.** The props are the same as `MetricCard` (`label`, `value`, `hint`, `icon`, `tone`, `badge`), so a screen swaps the import and nothing else. The component formats no money and decides no status. A long figure is truncated with the full text in its `title`, so the number is never lost.

**Where it is used.** Post to ledger (4 tiles), Payroll Home (4), Run payroll step 3 (4), Pay runs (4), Taxes and statutory → Obligations (3). Code: `src/features/mfin/components/PayrollStat.tsx`, which also exports `PayrollStatGrid`.

**Why a new component and not a change to `MetricCard`.** `MetricCard` is also used by the MFIN Dashboard, which this redesign must not touch. When the owner wants the Dashboard to match, change `MetricCard` once and delete `PayrollStat`.

**Grid.** `PayrollStatGrid` is one column on a phone, two from 640 px, four from 1024 px; with `columns={3}` it is one column and then three from 640 px. The class names are written out in full because Tailwind only keeps classes it can see.

**Tests.** `PayrollStat.test.tsx` covers the text, the small icon beside the text, the full figure in `title`, no empty hint line, and the grid widths. Existing screen tests find a tile with `closest('[data-payroll-stat]')`; they used to match the padding class `p-5`, which was an accident of styling.

## 3. Tone, type and spacing

| Item | Rule |
|---|---|
| Tones | `accent` for neutral totals, `success` for completed, `warning` for needs attention, `critical` for refused, `info` for in progress, `neutral` for inactive. The tone tints the icon well only; the figure stays the text colour. |
| Figures | Use the `mfin-figure` class (tabular numerals). Money is always formatted by the caller with the record's own currency, never a default. |
| Labels | Sentence case. 12 px for tile labels, 14 px for table text, 16 px for card titles. |
| Spacing | 12 px between tiles, 16 px between cards, 16 px side padding on a phone. |
| Corners | Cards 16 px, icon wells 8 px, badges fully round. |
| Icons | Lucide, stroke 1.9. 17 px in a tile, 16 px inside a button. Always `aria-hidden`; the words carry the meaning. |
| Motion | None added. The page already respects reduced motion. |

## 4. Page shape

Every payroll screen follows the same order, so people learn it once:

1. **Title and one-line purpose** (the existing `MfinScreen` header).
2. **The next step**, if there is one, in plain words ("Approve the draft run").
3. **Summary tiles**, at most four.
4. **The main table or form**, with its actions above it.
5. **Details and history** below, collapsed or secondary.

Buttons: one primary action per screen, shown first. Secondary actions are ghost or secondary buttons. A disabled button always has its reason written next to it; the existing reason lists on Pay runs are the model.

## 5. Accessibility

- Text and tile backgrounds keep the token contrast the rest of MFIN already meets; no payroll component sets its own colour.
- The tile is a plain container, not a control. Its icon is hidden from assistive technology and the label and figure are in reading order.
- Focus rings, dialog focus handling and keyboard behaviour stay with the existing components.
- A figure cut short on a narrow screen exposes the full value through `title`.
- Touch targets are unchanged.

## 6. What was not changed

Logic, services, database functions, privileges, routes, menu order, the MFIN Dashboard, `MetricCard`, the payslip PDF and on-screen payslip, the Pay runs table and Actions menu, the charts (`PayDonut`, `TrendBars`), and the vendor tree.

## 7. Next steps for the same design language (not done)

These are proposals, in priority order. Each is presentation only.

1. **Status strip on Pay runs.** Show the run status as one badge with the next action beside it, instead of repeating the status in the heading and the table.
2. **Run payroll wizard.** Show the five steps as a compact progress bar with the current step named, and move the long explanatory text into a "How this works" disclosure.
3. **Payroll Home.** Fold "How a payroll month works" and "Quick links" into one collapsible card; keep the to-do list on top.
4. **Tables.** Right-align money columns, keep the first column sticky on a phone, and show the row's status as a badge rather than text.
5. **Empty states.** One sentence and one button, using the existing `EmptyPanel`.
6. **Tile hints.** Shorten hint text so a tile never needs more than one line under the figure.

The enhancement documents ([PAYROLL-AFTER-ENHANCEMENTS.md](newPayRollProto/PAYROLL-AFTER-ENHANCEMENTS.md)) add new controls (Statutory tab, Build from CTC, rules section). They should use `PayrollStat`, the page shape in section 4 and the tones in section 3.

## 8. Verification status

The build passes, lint is clean on the touched files, and the 106 payroll-related tests pass. **I have not looked at the new tile in a browser.** The Post to ledger screen needs a signed-in session and a database, so the sizes above come from the Tailwind classes, not from a screenshot. Open Post to ledger, Payroll Home and Pay runs at phone, tablet and desktop widths, in light and dark, before treating the visual result as final.
