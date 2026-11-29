# BSO design system

**World:** clean white reading ground, heritage red, saffron gold, in a 60-30-10 balance. Large red areas are deep red and carry the moving silk; bandhani four-dot clusters in saffron gold around a white centre mark them. Rangoli dot rows are the only divider.

## Colour: 60-30-10 (every text pair passes WCAG AA, checked in the browser)
Use only the semantic tokens in `src/styles/global.css`, never raw colours.

| Share | Token | Hex | Use |
|---|---|---|---|
| 60% | `--color-background`, `--color-surface` | #FFFFFF | page, header, hero, cards, forms, menus |
| | `--color-surface-secondary` / `-muted` | #F7F7F7 / #FAFAFA | alternate bands, quiet panels |
| | `--color-border` / `-strong` | #E5E7EB / #8C8C8C | dividers / form fields (3.4:1) |
| 30% | `--color-primary` | #B90018 | headings, links, primary buttons, active nav (6.8:1 on white) |
| | `--color-primary-hover` / `-active` | #8B0012 / #70000E | hover, pressed, deep text |
| | `--color-primary-surface` | #8B0012 | large red areas (page heads, footer, membership band, featured tier, carousel bar) |
| | `--color-primary-light` / `-muted` | #FDF0F1 / #FBE2E5 | hover and active fills, hero mandala dots |
| 10% | `--color-accent` | #F5B82E | header call to action, buttons on red, badges, play button, timeline ring, bandhani dots |
| | `--color-accent-hover` / `-light` / `-decoration` | #D99A16 / #FFF3D6 / #E8B84C | hover, notice fill, ornaments and dot rules |
| text | `--color-text-primary` / `-secondary` / `-muted` | #262626 / #525252 / #737373 | body, secondary, quiet |
| | `--color-text-on-accent` | #402600 | text on gold (7.9:1) |
| | `--color-text-inverse` / `-on-primary` | #FFFFFF / #FBE2E5 | text on red |

Gold is never a large background and never small text on bright red (#B90018 gives gold only 3.8:1). On red grounds the primary button turns gold.

## Type
Rozha One (display, Latin + Devanagari, ready for Hindi in v2) for headings, prices and dates. Hind (Latin + Devanagari) for body at 18px, 17px minimum for UI text. Both self-hosted via Fontsource.

## Components
Buttons: red primary (white text) and red outline (white fill), a saffron-gold accent for the header's Become a Member and for any primary button on red, plus light/ghost variants on red; 52px tall, step up 1px on hover, press down on click. Cards: white, 1px grey line, 18px radius; linked cards lift 2px and their photo zooms 1.03. Header: white, red brand name, charcoal links, soft-red hover and active item. Hero headline: "Rooted in tradition." in red, "United in community." in charcoal. Date tile: gold block with Rozha day number in dark brown; ended events turn light grey. Status always as text badge (Upcoming / Ended), never colour alone.

Home hero: a centred introduction on cream (the 1971 founding seal between two gold lines, the Rozha headline, saffron and outline buttons, the membership price), a faint bandhani lattice fading in from the outer edges, then the committee carousel at up to 1600px wide. Committee photos are never cropped: each is contained in one 5:2 frame (16:9 on phones) with a blurred, dimmed copy of itself filling the space around it. Controls live in a maroon bar under the photo, never over it, and a gold year timeline below reads oldest to newest.

Silk: every maroon field (page heads, the footer, the membership band and card, sponsor panels, the featured price card, the carousel bar) is a window onto one moving maroon silk (`src/components/Silk.tsx`, shader in `src/components/ui/j-shader.tsx`). The silk is rendered once per frame at window size and each field shows the slice beneath it, so it reads as one cloth seen through many openings, flowing on as the page scrolls. It only moves between #4B0E1A and #86203A, so cream text keeps about 8:1 and marigold about 5:1. Without WebGL the fields stay flat maroon. Bandhani dots and marigold rims sit above the silk. Small controls (buttons, chips) stay solid. The admin portal has no silk.

## Motion
One authored moment: the hero introduction rises in, line by line, then the carousel. The carousel crossfades every 7 s and the timeline's gold ring travels to the year on show. Pause and play, prev/next, the year timeline, arrow keys, swipe and a fullscreen view all drive it, and hover or focus holds it. Reduced motion starts it paused and stops the rest.
