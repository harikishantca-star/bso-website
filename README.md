# Brahmin Samaj of Ontario website

React 18 + TypeScript (strict) + Vite. Every page is prerendered to static HTML at build time, so it is fast, crawlable and can be hosted free on Netlify or Vercel.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # type-check, build, prerender 35 pages + 404 + sitemap.xml into dist/
npm test             # content validation, event logic, form and pricing tests
npm run lint
```

`npm run build:preview` makes a hash-routed copy in `dist-preview/` that opens from any static file host.

## Before launch: what to fill in

| What | Where |
|---|---|
| BSO logo | `public/logo.png` (square, at least 104×104). The header picks it up automatically. |
| Square payment links (6 tiers + donation) | `src/content/pricing.json`, every `paymentUrl` starting `https://square.link/u/REPLACE-` |
| Member and sponsor benefits | `benefits` in `pricing.json`; then set `benefitsPendingNote` to `""` |
| "Debit cards only" note | `debitOnlyNote` in `pricing.json` |
| Sponsor tiers (Platinum vs Diamond), logos, websites | `src/content/sponsors.json` |
| Committee photos; contact details **only with each member's approval** | `src/content/committee.json` |
| Committee slideshow photos 2019–2026, president portrait and full message | `src/content/site.json` |
| Event dates for Karaoke Night and AGM 2027 | `src/content/events.json` |
| Album photos | `src/content/galleries.json` (12 albums, 2023–2025) |
| Admin portal | See **Admin portal** below: connect Supabase and add the first admin |
| Form delivery | Create 3 Formspree forms sending to info@brahminsamajontario.org, put their IDs in `.env` (see `.env.example`) |
| Analytics | `VITE_PLAUSIBLE_DOMAIN` in `.env` |
| Social share image | `public/og-image.png`, 1200×630 |
| Legal text | `src/content/legal.json`: draft Disclaimer and PIPEDA privacy policy, needs committee and legal advisor review |

Until a photo is added, its slot shows a labelled placeholder saying what belongs there.

## How it fits together

- `src/content/*.json`: all content that changes (events, committee, sponsors, galleries, pricing, site settings, legal). Never hard-coded in pages. `src/test/content.test.ts` validates every file, so a typo in the CMS fails the build instead of breaking the site.
- Event status (Upcoming / Ended) is computed from the date; it is never stored. Upcoming sorts soonest first; past events sit in a collapsible section.
- Payment button labels are generated from `priceCad`, so a button can never show a different amount from its tier.
- Forms: React Hook Form + Zod (`src/lib/schemas.ts`), honeypot spam trap, errors under each field. Without a Formspree ID the form says plainly that nothing was sent.
- SEO: per-page titles, descriptions, Open Graph (`react-helmet-async`), schema.org Organization and Event JSON-LD, `sitemap.xml`, `robots.txt`.
- Redirects from the old WordPress URLs: `public/_redirects` (Netlify) and `vercel.json` (Vercel).

## Admin portal (`/admin`)

Committee members edit the whole site at **brahminsamajontario.org/admin**: events, committee, sponsors, photo albums, prices and Square links, the home slideshow and President's message, contact details and the legal pages. Saved changes appear on the site at once.

- **Sign in:** Google account or email link, no password. Google needs Authentication → Sign In / Providers → Google switched on with a Google Cloud OAuth client. Only emails in the `admins` table can sign in or save; the database enforces this too (row-level security).
- **Overview:** a "Before launch" checklist (placeholder payment links, missing photos and logos, undated events) and when each section was last saved and by whom.
- **Editing:** every save is checked against the same rules as the build (`src/content/schemas.ts`), with errors shown on the field. Unsaved changes are kept while you move between sections, and the browser warns before you leave.
- **Database:** one table per kind of content (events, committee, sponsors and so on), with the rules enforced by the database as well as the browser. See [`docs/DATABASE.md`](docs/DATABASE.md).
- **History:** every added, changed or removed item is recorded in `audit_log` with who did it and the data before and after, so a mistake can be put back from the Supabase table editor.
- **Demo mode:** with no Supabase keys, the portal saves to the browser instead; that is how the preview link works.

### Connecting Supabase (one time, about 15 minutes)

1. Create a free project at supabase.com (region: Canada).
2. SQL Editor → run `supabase/schema.sql`, then `supabase/seed.sql` (regenerate it with `npm run seed` if you edited the JSON files). To check the security rules, run `supabase/tests/rls_test.sql`; it changes nothing.
3. Add the first admin: `insert into public.admins (email, role) values ('name@domain', 'admin');`
4. Authentication → URL configuration: set the Site URL to `https://www.brahminsamajontario.org` and add `https://www.brahminsamajontario.org/admin` to Redirect URLs. Turn off "Allow new users to sign up" — invite people from Authentication → Users → Invite, and add them to `admins`.
5. Authentication → SMTP: connect a real mail sender (the built-in one only sends a few emails an hour).
6. Copy Project URL and anon key into `.env` / your host's environment as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
7. Optional, for search engines: Database → Webhooks → on `audit_log` insert, POST to your Netlify or Vercel build hook. Pages are then re-prerendered within a minute of each save. (Visitors see changes immediately either way.)

## Hosting

Netlify or Vercel: build command `npm run build`, publish directory `dist`, plus the Supabase variables above. `public/_redirects` (Netlify) and `vercel.json` hold the old-URL redirects and the SPA fallback.

## CI/CD

`.github/workflows/ci.yml` runs on every push to `main` and on every pull request:

1. **App:** typecheck, lint, unit tests, and a full build with prerendering. It also checks that `supabase/schema.sql` and `seed.sql` match the migrations and content files.
2. **Database:** starts a local Supabase (PostgreSQL 15, as in production) with the CLI and applies every migration and the seed. Then it runs `supabase/tests/rls_test.sql`, runs the migrations again to prove re-running them is safe, and calls the public API as a visitor.
3. **Deploy:** only after both pass. Pull requests get a Vercel preview, and its link is posted on the PR. `main` deploys to production.

**To turn on deploys** (until then the deploy job is skipped with a notice):
1. Create the Vercel project: import the repo at vercel.com/new, or run `npx vercel link`. In Project → Settings → Environment Variables, add the variables from `.env.example` for Production and Preview.
2. In Project → Settings → Git, turn off automatic deployments (or don't connect the Git integration at all), so Vercel doesn't deploy untested commits alongside the workflow.
3. In GitHub → Settings → Secrets and variables → Actions, add:
   - `VERCEL_TOKEN`, from vercel.com/account/tokens;
   - `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`, from `.vercel/project.json` after `npx vercel link`.

Database migrations are not applied to the live Supabase project automatically. Run new ones in the SQL Editor, as described in `docs/DATABASE.md`.

## Design files

`design/` holds the original design canvas (one `.dc.html` artboard per page), `PRODUCT.md` and the design direction. `DESIGN.md` describes the design system.

### Quick guide for committee editors

1. Open `/admin` and press **Continue with Google**, or enter your email and click the link in the email.
2. Pick a section on the left. Open an item, change it, press **Save and publish**.
3. **New event:** Events → *New event*. Leave the date empty while it is "to be announced". It moves to Past events by itself the day after.
4. **After the AGM:** Committee → *New member* for each person with the new term (e.g. `2027-2028`).
5. **Photos:** Photo albums → open the album → *Add photos* (you can pick many at once).
6. **Prices:** change only the number; every button on the site follows it. Paste a new Square link if Square issued one.
