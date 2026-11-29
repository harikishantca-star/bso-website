# Cultural artwork: where things stand (paused 2026-11-29)

Branch `feat/heritage-red-theme`. **Nothing is committed yet**: all of this is in the working tree.

## What was asked
Add artwork inspired by Indian culture and heritage, plus the Toronto community, behind the white site: mandalas, lotus, rangoli, temple arches, a Toronto skyline with the CN Tower, red and gold dividers, and restrained motion. Keep the 60-30-10 colour rule (white, heritage red, saffron gold), and keep all existing content and behaviour. A follow-up asked to "add more please".

## What was built
- `src/components/artwork/`
  - `geometry.ts`: helpers that build petals, rings, dots and scalloped edges. Repeated shapes merge into one path each, so the page stays light.
  - `Motifs.tsx`: the motifs.
    - Mandalas, two styles: heritage and floral.
    - `LotusOrnament`, `RangoliPattern`, `HeritageArch`, `TorontoSkyline`, `DecorativeCorner`.
    - `HeritageDivider`, three styles: lotus, diamond and rangoli.
    - `FloralBorder`, `HeritageWave`, `GeometricPattern` (jali), `PaisleyPattern`.
    - `Diya`, `Toran`, `Kalash`, `BandhaniAccent`.
    - Every motif takes size, position, colour, `opacity` for its lines, `accentOpacity` for its gold, and an optional motion: spin, float, grow, reveal or flicker.
  - `SectionArtwork.tsx`: the art for each section, plus `CulturalBackground` and `PhotoHalo`.
    - `CulturalBackground` is the art layer behind a section. It ignores clicks and taps and fades in on first view.
    - `PhotoHalo` puts a mandala behind a portrait.
    - Each section's art is set up once, by name (24 of them, such as `hero` or `plans`).
    - `SectionArtwork` is memoised. Without that, typing in a form redrew every mandala and the contact form test timed out.
  - `artwork.css`: line and fill styles, the animations, and the positions for each section, with phone and tablet versions.
- Every public page now has its art, wired in through `SectionArtwork` and the `cultural-section` class. The full list of what goes where is in the **Artwork** section of `DESIGN.md`.

## Verified (2026-11-29)
- Typecheck, lint, all 21 unit tests and the production build with prerender (35 pages plus the 404) pass.
- Playwright screenshots of all 15 main pages at 1440 px and 390 px: no sideways scrolling, no console errors, and the art stays clear of text, buttons and photos.
- Fresh page loads on all 15 pages: no crashes.

## Known things
- The "Component is not a function" error in the dev server came from hot reload after `SectionArtwork` became memoised. A page refresh, or restarting `npm run dev`, clears it. A fresh load of every page works.
- The committee carousel and member photos had not finished loading in the screenshots. The art is positioned to stay clear of them, but it has not been seen next to real photos yet. Check this in the browser.
- The spec suggested `.svg` files in `public/artwork/`. The art is drawn in code instead, so it takes the theme colours, keeps the same thin line at any size and needs no downloads. Static `.svg` files could be exported if they are needed for print or social media.
- The prerendered home page is about 113 KB of HTML, because the SVG is inline.
- Playwright is not a project dependency. It was installed only in a temporary folder for screenshots.

## Open decisions for next session
1. Is the level of artwork right? The options are more visible everywhere, more in particular places, or toned back.
2. Look over the site in the browser with real photos loaded.
3. Then commit, and decide whether to open a pull request into `main`.

## How to look at it
`npm run dev`, then open `/`, `/about-us`, `/get-involved`, `/get-involved/memberships`, `/contact-us` and a missing page such as `/nope`.
