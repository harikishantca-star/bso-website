# BSO design system

**World:** clean white reading ground, heritage red, saffron gold, in a 60-30-10 balance. Large red areas are deep red and carry the moving silk; bandhani four-dot clusters in saffron gold around a white centre mark them. Behind the white sections sits the samaj's own line artwork (mandalas, lotus, rangoli, temple arches, a Toronto skyline), faint, and placed differently in each section.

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

Home hero: a centred introduction on cream (the 1971 founding seal between two gold lines, the Rozha headline, saffron and outline buttons, the membership price), the hero artwork behind the introduction only (see Artwork), then the committee carousel at up to 1600px wide. Committee photos are never cropped: each is contained in one 5:2 frame (16:9 on phones) with a blurred, dimmed copy of itself filling the space around it. Controls live in a maroon bar under the photo, never over it, and a gold year timeline below reads oldest to newest.

Silk: every maroon field (page heads, the footer, the membership band and card, sponsor panels, the featured price card, the carousel bar) is a window onto one moving maroon silk (`src/components/Silk.tsx`, shader in `src/components/ui/j-shader.tsx`). The silk is rendered once per frame at window size and each field shows the slice beneath it, so it reads as one cloth seen through many openings, flowing on as the page scrolls. It only moves between #4B0E1A and #86203A, so cream text keeps about 8:1 and marigold about 5:1. Without WebGL the fields stay flat maroon. Bandhani dots and marigold rims sit above the silk. Small controls (buttons, chips) stay solid. The admin portal has no silk.

## Artwork
Original line art drawn in code (`src/components/artwork/`): no image files, theme colours, hairline strokes that keep one weight at every size, all `aria-hidden` and ignoring the pointer. Motifs: `MandalaDecoration` (heritage, floral), `LotusOrnament`, `RangoliPattern`, `HeritageArch`, `TorontoSkyline`, `DecorativeCorner`, `HeritageDivider` (lotus, diamond, rangoli), `FloralBorder`, `HeritageWave`, `GeometricPattern` (jali), `PaisleyPattern`, `Diya` (oil lamp, flame flickers), `Toran` (mango-leaf and marigold garland), `Kalash` and `BandhaniAccent` (one gold knot). `PhotoHalo` sets a floral mandala behind a portrait. Each takes size, position, `opacity` for its red lines, `accentOpacity` for its gold points, colours and an optional motion.

Layers: white ground, jali or paisley (about 5%), mandalas (12–20% lines), architecture and skyline, gold points (60–100%), then the content. A section gets `cultural-section` and a `<SectionArtwork scene="…" />` as its first child; positions and small-screen cuts live in `artwork.css` under `.scene-<name>`.

| Where | Composition |
|---|---|
| Home hero | temple mandala left (turning), floral mandala and skyline right, jali at the edges; lotus over the seal; red and gold wave under the carousel. Never over the photographs. |
| Home | floral mandala behind 1971 and a jali; lotus divider; the President's portrait haloed, paisley and a diya; rangoli and gold knots in Coming up; a toran over the sponsors |
| About | temple arches in the margins of the history; paisley and a lotus with the values; the President haloed |
| Committee | four ornamental corners and a faint mandala round the roll, a bandhani diamond divider |
| Events, event page | rangoli, a floral mandala and a diya at the edges |
| Get involved | a toran across the top, a diya at each side |
| Membership | a lotus by the plans; a vine border, lotus and kalash in the joining steps |
| Sponsorship, sponsors | corners and a mandala round the tiers, a kalash by the season, a toran over the sponsor roll |
| Donations, volunteer, registration | a kalash, rangoli or temple arch at one margin, a mandala at the other |
| Media, albums, legal | two small corners only: photographs and words lead |
| Contact | the skyline along the foot, a floral mandala top right |
| Not found | a slowly turning mandala behind the 404 |
| Page heads, footer | gold mandalas at about 20% on the silk, a gold lotus beside page titles; a double gold rule under the footer's bandhani |

Not every section has art, and no two sections compose it the same way. On phones the large pieces shrink or go, the gold ornaments stay.

## Motion
One authored moment: the hero introduction rises in, line by line, then the carousel. The carousel crossfades every 7 s and the timeline's gold ring travels to the year on show. Pause and play, prev/next, the year timeline, arrow keys, swipe and a fullscreen view all drive it, and hover or focus holds it. Reduced motion starts it paused and stops the rest.

Artwork: the hero and 404 mandalas turn once in 120 s, rangoli drift, diya flames flicker, the hero's gold lines draw outward and its lotus rises, and each section's art fades in the first time it scrolls into view. Turning, drifting and flickering stop below 900 px. `SectionArtwork` is memoised so typing in a form never redraws the art; all of it stops for reduced motion.
