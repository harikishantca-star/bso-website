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

Home hero: a centred introduction on cream (the 1971 founding seal between two gold lines, the Rozha headline, saffron and outline buttons, the membership price), a faint bandhani lattice fading in from the outer edges, then the committee carousel at up to 1600px wide. Committee photos are never cropped: each is contained in one 5:2 frame (16:9 on phones) with a blurred, dimmed copy of itself filling the space around it. Controls live in a maroon bar under the photo, never over it, and a gold year timeline below reads oldest to newest.

## Motion
One authored moment: the hero introduction rises in, line by line, then the carousel. The carousel crossfades every 7 s and the timeline's gold ring travels to the year on show. Pause and play, prev/next, the year timeline, arrow keys, swipe and a fullscreen view all drive it, and hover or focus holds it. Reduced motion starts it paused and stops the rest.
