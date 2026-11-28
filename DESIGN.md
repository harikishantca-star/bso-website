# BSO design system

**World:** bandhani, the Gujarati tie-dye of Navratri chaniya cholis. Deep maroon fields carry a lattice of marigold four-dot clusters around a cream centre; reading happens on cream. Rangoli dot rows are the only divider.

## Colour (all text pairs pass WCAG AA)
| Token | Hex | Use |
|---|---|---|
| cream | #FBF4E6 | page ground |
| sand | #F3E6CC | alternate band |
| maroon | #6E1526 | hero, page heads, membership band, featured tier |
| maroon-deep | #4B0E1A | headings, footer, text on saffron |
| saffron | #E9862A | primary buttons (maroon-deep text, 6:1) |
| marigold | #F4B63F | bandhani dots, members-only notice, accents on maroon (7.7:1) |
| gold | #B4852A | dot rules only, never text |
| ink / muted | #2B1B15 / #66503F | body / secondary text |

## Type
Rozha One (display, Latin + Devanagari, ready for Hindi in v2) for headings, prices and dates. Hind (Latin + Devanagari) for body at 18px, 17px minimum for UI text. Both self-hosted via Fontsource.

## Components
Buttons: one pill pair (saffron primary, maroon outline) plus light/ghost variants on maroon; 52px tall, step up 1px on hover, press down on click. Cards: cream-card, 1px sand line, 18px radius; linked cards lift 2px and their photo zooms 1.03. Date tile: marigold block with Rozha day number; ended events turn sand. Status always as text badge (Upcoming / Ended), never colour alone.

## Motion
One authored moment: the hero text rises in once and the committee slideshow crossfades every 6 s with a visible Pause, year buttons, prev/next and arrow keys; hover or focus holds it. Reduced motion stops everything.
