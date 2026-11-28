# Database

The website's content lives in Supabase (PostgreSQL). Visitors read it, and committee members on the admin list edit it in the admin portal at `/admin`. There is no separate backend server. The browser talks to Supabase directly, and the database itself decides who may read or change what.

- [How it fits together](#how-it-fits-together)
- [Design decisions](#design-decisions)
- [Tables](#tables)
- [Functions](#functions)
- [Security](#security)
- [Migrations and setup](#migrations-and-setup)
- [Undoing a mistake](#undoing-a-mistake)
- [Testing](#testing)

## How it fits together

```text
Public pages ─┐                                   ┌─ events, committee_members, sponsors,
Build step   ─┼─ get_site_content() ─ reads ──────┤  price_tiers, galleries, gallery_photos,
              │                                   │  site_settings, hero_slides,
Admin portal ─┴─ save_section(key, data) ─ writes ┘  legal_pages, legal_sections
                                                         │ every change
                                                         ▼
                                                     audit_log
```

- **Public pages** (`src/lib/backend.ts`) and the **build** (`scripts/prerender.mjs`) make one request to `get_site_content()`. It returns all content in the same JSON shape as `src/content/*.json`, so the pages didn't need to change. If the request fails, or the database is empty, the site shows the content built into it.
- **The admin portal** (`src/admin/store.ts`) edits one section at a time, the same way as before. **Save** calls `save_section()`, which writes the section to its tables in one transaction.

## Design decisions

| Decision | Why |
|---|---|
| **No backend server.** Supabase row-level security (RLS) is the only authorization layer. | A server would need the service-role key, which bypasses RLS, and every permission check would have to be rebuilt by hand. A static site plus RLS has less to run and less to get wrong. |
| **One table per kind of content.** | The database can enforce rules itself (unique web addresses, valid links, positive prices, sponsors only on sponsorship tiers), and history is kept per item rather than per section. |
| **Pages and the portal keep their JSON shape.** | `get_site_content()` and `save_section()` translate between tables and the existing JSON, so the site's components stayed as they were. |
| **Admins are matched by email.** | That lets someone be added to `admins` before they first sign in. The email comes from Google or the email link, and both are verified. |
| **No soft delete.** | A `deleted_at` flag would need filtering in every query. `audit_log` keeps the full row of anything deleted, so it can still be restored. |
| **Few indexes.** | The site has tens of rows, not thousands. The indexes are on foreign keys and the orders pages sort by. Full-text search isn't worth it at this size. |
| **The President is a committee member.** | `site_settings.president_member_id` points at their committee row, so the name and term aren't stored twice. |
| **Left out on purpose:** organizations, member accounts, tags, blog posts, form submissions. | BSO is one organization, memberships are bought in Square, and forms are emailed through Formspree. Add these only when there's a real need. |
| **UUID ids**, except `site_settings` (always row `1`), `admins` (keyed by email) and `audit_log` (a growing log, so plain numbers). | |

## Tables

```mermaid
erDiagram
  committee_members ||--o| site_settings : "is President (RESTRICT)"
  price_tiers ||--o{ sponsors : "sponsorship tier (RESTRICT)"
  galleries ||--o{ gallery_photos : "photos (CASCADE)"
  legal_pages ||--o{ legal_sections : "sections (CASCADE)"

  site_settings { smallint id PK "always 1" uuid president_member_id FK }
  committee_members { uuid id PK text term text member_group }
  hero_slides { uuid id PK int year }
  events { uuid id PK text slug UK date event_date }
  price_tiers { uuid id PK text code UK text kind }
  sponsors { uuid id PK uuid tier_id FK text tier_kind FK }
  galleries { uuid id PK text slug UK int year }
  gallery_photos { uuid id PK uuid gallery_id FK }
  legal_pages { uuid id PK text slug UK }
  legal_sections { uuid id PK uuid page_id FK }
  admins { text email PK text role }
  audit_log { bigint id PK text table_name text record_id }
```

All content tables have `created_at` and `updated_at`, which a trigger keeps current. `gallery_photos` has `created_at` only, because photos are replaced rather than edited. List tables have `sort_order`, which is the item's position in the admin portal's list. The JSON names the site uses are shown in brackets.

### `events`
A gathering on the Events page.

| Column | Type | Rules |
|---|---|---|
| `slug` (`slug`) | text | Required, unique, lowercase letters, numbers and dashes. The page address `/events/<slug>`. |
| `title` (`title`) | text | Required, at least 2 characters |
| `event_date` (`date`) | date | Empty while the date is to be announced |
| `date_hint` (`dateHint`) | text | e.g. "April 2027" while there's no date |
| `start_time`, `end_time` (`startTime`, `endTime`) | time | Optional. There's no "end after start" rule, because garba nights run past midnight. |
| `venue`, `address` | text | Required |
| `map_url`, `register_url` (`mapUrl`, `registerUrl`) | text | Optional, must be an `http(s)://` link |
| `image_url` (`image`), `description` | text | Optional |
| `members_only` (`membersOnly`) | boolean | Default true |

Upcoming or past is worked out from the date and never stored. Index: `event_date`.

### `committee_members`
Committee, executives, trustees and support team, kept for every term.

| Column | Type | Rules |
|---|---|---|
| `name`, `role` | text | Required |
| `member_group` (`group`) | text | `executive`, `committee`, `trustee` or `support` |
| `term` | text | Like `2026-2027` |
| `photo_url` (`photo`), `phone` | text | Optional |
| `email` | text | Optional, must look like an email |
| `display_order` (`order`) | integer | Order within the group on the Committee page |

Index: `(term, member_group, display_order)`, the order the Committee page reads in.

### `site_settings`
A single row (`id = 1`): the organization's details, the President's message, and the donation settings from Prices and payments.

| Column | Type | Rules |
|---|---|---|
| `name`, `tagline`, `mailing_address` | text | Required |
| `founded_year` (`founded`) | integer | 1900–2100 |
| `email` | text | Required, must look like an email |
| `phone` | text | Optional |
| `facebook_url`, `instagram_url`, `site_url` | text | Required `http(s)://` links |
| `president_member_id` | uuid → `committee_members` | Required. **RESTRICT**: the sitting President can't be deleted until another is chosen. |
| `president_photo_url` (`president.photo`) | text | Only when the home page uses a different portrait from the committee one |
| `president_opening`, `president_summary` | text | Required |
| `president_message` | text | Optional |
| `donation_suggested_cad` (`donation.suggested`) | integer[] | Each amount above 0 |
| `donation_payment_url` (`donation.paymentUrl`) | text | `http(s)://` link |
| `debit_only_note` (`debitOnlyNote`) | boolean | Default false |
| `benefits_pending_note` (`benefitsPendingNote`) | text | Default empty |

### `hero_slides`
The home page slideshow: `year` (1971–2100), `title` (required) and `image_url`, in `sort_order`.

### `price_tiers`
Membership and sponsorship tiers. Every Buy button on the site uses these prices.

| Column | Type | Rules |
|---|---|---|
| `code` (`id` in the JSON) | text | Required, unique, lowercase with dashes (`family`, `gold`). Sponsors refer to tiers by this code. |
| `kind` | text | `membership` or `sponsorship`. Decides whether it shows under `memberships` or `sponsorships`. |
| `name` | text | Required |
| `price_cad` (`priceCad`) | integer | Above 0 |
| `period` | text | `year` or `event` |
| `covers` | text | Optional |
| `benefits` | text[] | An ordered list |
| `payment_url` (`paymentUrl`) | text | Required `http(s)://` link (Square) |
| `featured` | boolean | Default false |

`unique (id, kind)` exists so that `sponsors` can point at a tier and its kind together.

### `sponsors`
A business or family sponsor for a season.

| Column | Type | Rules |
|---|---|---|
| `name`, `term` | text | Required |
| `tier_id`, `tier_kind` | → `price_tiers (id, kind)` | `tier_kind` is always `sponsorship`, so a sponsor can only be on a sponsorship tier. **RESTRICT**: a tier with sponsors can't be deleted or turned into a membership tier. |
| `logo_url` (`logo`) | text | Optional |
| `website_url` (`websiteUrl`) | text | Optional `http(s)://` link |

The JSON shows the tier's `code` as `tier`. Index: `(tier_id, tier_kind)`.

### `galleries` and `gallery_photos`
Photo albums and their photos.

- **`galleries`:** `slug` (unique, as for events), `title`, `year` (1971–2100), `cover_url` (`cover`), `video_url` (`videoUrl`, an `http(s)://` link), and `placeholder_count` (`photoCount`, the number of placeholders shown until photos are uploaded).
- **`gallery_photos`:** `gallery_id` → `galleries` with **CASCADE**, so deleting an album deletes its photos. Also `image_url` and `sort_order`, with `unique (gallery_id, sort_order)`.

The JSON shows each album's photos as a plain list of URLs (`photos`).

### `legal_pages` and `legal_sections`
The Website Disclaimer and Privacy policy pages.

- **`legal_pages`:** `slug` (`disclaimer` or `privacy`), plus `title` and `intro`, both required.
- **`legal_sections`:** `page_id` → `legal_pages` with **CASCADE**. Also `heading` (required), `paragraphs` (text[]) and `sort_order`, with `unique (page_id, sort_order)`. The JSON shows each section as `[heading, [paragraphs]]`.

### `admins`
Who may edit: `email` (primary key, lowercase) and `role` (`admin` or `editor`, which currently behave the same). Manage it in the SQL Editor or Table Editor; it can't be changed through the website.

### `audit_log`
One row for every insert, update or delete on a content table. The database trigger `write_audit()` writes it, and nobody else can.

| Column | Type | Meaning |
|---|---|---|
| `table_name`, `record_id` | text | What changed |
| `action` | text | `insert`, `update` or `delete` |
| `section` | text | The admin portal section it was saved from. Empty for direct SQL edits. |
| `old_data`, `new_data` | jsonb | The whole row before and after |
| `changed_by` | text | The admin's email, or the import's name for SQL-editor imports |
| `changed_at` | timestamptz | When |

Indexes: `(table_name, record_id, changed_at desc)` for one item's history, and `(section, changed_at desc)` for "last saved".

The old `content` and `content_history` tables are still in the database, untouched, as a backup from before this design. Nothing reads or writes them any more. They can be dropped in a later migration once the new tables have been in use for a while.

## Functions

| Function | Who can call it | What it does |
|---|---|---|
| `get_site_content()` | Everyone | Returns all content as `{ events, committee, sponsors, galleries, pricing, site, legal }`, with an `id` on list items. Returns `{}` until the database is seeded. |
| `save_section(p_key, p_data)` | Signed-in users. Anyone not on the admin list is refused. | Saves one section in one transaction: updates items that changed, adds new ones and removes ones no longer in the list. Items are matched by `id`, or by web address (events, albums) or code (price tiers) when they have no id. Unchanged items aren't touched, so they leave no history. Returns the section as stored, including the ids of new items. |
| `get_section_meta()` | Signed-in users. Non-admins get `{}`. | When each section was last saved and by whom, read from `audit_log`. |
| `is_admin()` | Everyone | Whether the signed-in email is in `admins`. The RLS policies use it. |
| `set_updated_at()`, `write_audit()` | Triggers only | Keep `updated_at` current and write `audit_log` |

Both content functions run with the caller's own rights (`security invoker`), so grants and RLS apply to them as they do to any other request. `write_audit()` and `is_admin()` run with the owner's rights (`security definer`) so they can read `admins` and write `audit_log`. Both set `search_path` to prevent it being hijacked.

`save_section()` refuses, with a message the portal shows as it is:

- **Duplicates:** two items with the same web address, two tiers with the same code, or the same item twice in a list.
- **Sponsor on an unknown tier:** a sponsor on a tier that isn't a sponsorship tier.
- **Removing the sitting President** from the committee.
- **Removing a tier that still has sponsors.**
- **Unknown President:** a President whose name doesn't match anyone in the committee.
- **Breaking any table rule** above, such as an invalid web address, a link without `https://`, or a price of 0.

## Security

| | Visitor (`anon`) | Signed in, not on the list | Admin |
|---|---|---|---|
| Read content tables, call `get_site_content()` | yes | yes | yes |
| Insert, update or delete content, call `save_section()` | no (no grant) | no (blocked by RLS and refused by `save_section`) | yes |
| Read `admins`, `audit_log`, `get_section_meta()` | no | sees nothing | yes |
| Write `admins` or `audit_log` | no | no | no. Use the SQL Editor. |

**Grants.** Newer Supabase projects grant nothing on new tables, so the migrations grant exactly what each role needs, and RLS then limits the rows.

**Keys.** The site only uses the publishable (anon) key. The service-role key isn't used anywhere and must never be put in the site's environment.

**Input.** Zod checks every save in the browser (`src/content/schemas.ts`), and the table rules check it again in the database. Values reach SQL only as JSON parameters, never as pasted-together SQL text, so SQL injection isn't possible.

**Sign-in.** It uses Google or an email link. Sign-ups through the email link are off in the code. The first Google sign-in creates the account, so leave "Allow new users to sign up" on until every committee member has signed in once. Accounts that aren't on the admin list can't see or change anything.

## Migrations and setup

The migrations are in `supabase/migrations/`, in the order they run:

| File | What it does |
|---|---|
| `20261128000000_baseline.sql` | The original single-table schema: `content`, `admins`, `content_history`, photo storage |
| `20261128000100_shared_functions_and_audit.sql` | `set_updated_at()`, `audit_log`, `write_audit()` |
| `20261128000200_content_tables.sql` | The ten content tables, their rules, indexes and triggers |
| `20261128000300_rls_policies.sql` | Grants and RLS policies |
| `20261128000400_content_api.sql` | `get_site_content()`, `save_section()`, `get_section_meta()` |
| `20261128000500_copy_existing_content.sql` | Copies the old `content` rows into the new tables. Does nothing if that's already done. |

Every migration can safely be run again. None of them deletes data.

**Existing project (upgrading).** In SQL Editor, run the files from `…0100` to `…0500` in order, then run `supabase/tests/rls_test.sql`. Then deploy the new version of the site. Until it's deployed, the live site keeps reading the old `content` table, so nothing breaks in between. Edits saved in the admin portal during that time go to the old table, though, so avoid editing until the new version is live.

**New project.** In SQL Editor, run `supabase/schema.sql`, which is all the migrations in one file (regenerate it with `npm run db:schema`). Then run `supabase/seed.sql`, which loads `src/content/*.json` (regenerate it with `npm run seed`). The seed does nothing if the database already has content.

**Changing the schema later.** Add a new file to `supabase/migrations/` named `<YYYYMMDDHHMMSS>_<what>.sql`, then run `npm run db:schema`. Don't edit migrations that have already been run. If a column changes, update `get_site_content()`, `save_section()`, the Zod schema and the type together.

## Undoing a mistake

Every change is in `audit_log`. To see an item's history in the SQL Editor:

```sql
select changed_at, changed_by, action, old_data, new_data
from public.audit_log
where table_name = 'events'
  and 'diwali-dinner-2027' in (new_data ->> 'slug', old_data ->> 'slug')
order by changed_at desc;
```

To put something back, copy the values from `old_data` into the admin portal and save. That way the fix is checked and recorded like any other edit.

## Testing

**`supabase/tests/rls_test.sql`.** Run it in SQL Editor. It acts as a visitor, a signed-in non-admin and an admin, then rolls everything back. It checks that:

- visitors read everything and change nothing;
- non-admins change nothing and see no admin data;
- saving every section unchanged returns it exactly and writes no history;
- adding, editing and removing work and are logged with the admin's email;
- bad input is refused: web address, duplicate, link, price, sponsor on a membership tier, unknown section;
- the sitting President and sponsored tiers can't be removed;
- deleting an album deletes its photos;
- no one can write `audit_log` or `admins` through the API.

It ends with `All database tests passed`.

**`npm test`.** `src/test/content.test.ts` checks that the bundled content is valid and that validation keeps database ids, which the portal needs so that saving doesn't duplicate items.
