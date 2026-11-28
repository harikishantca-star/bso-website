-- One table per kind of website content. Replaces the single JSON-per-section `content` table,
-- which stays in place untouched until it is retired in a later migration.
-- sort_order is the position in the admin portal's list, so the site shows items in that order.

-- Committee comes first: site_settings points at the president's row.
create table if not exists public.committee_members (
  id uuid primary key default gen_random_uuid(),
  name text not null constraint committee_members_name_required check (length(trim(name)) > 0),
  role text not null constraint committee_members_role_required check (length(trim(role)) > 0),
  member_group text not null constraint committee_members_group_valid check (member_group in ('executive', 'committee', 'trustee', 'support')),
  term text not null constraint committee_members_term_format check (term ~ '^\d{4}-\d{4}$'),
  photo_url text,
  email text constraint committee_members_email_format check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text,
  display_order integer not null default 0, -- order within a group on the Committee page
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists committee_members_term_idx on public.committee_members (term, member_group, display_order);

-- The single row of organization-wide settings, the President's message and donation settings.
create table if not exists public.site_settings (
  id smallint primary key default 1 constraint site_settings_single_row check (id = 1),
  name text not null constraint site_settings_name_required check (length(trim(name)) > 0),
  tagline text not null constraint site_settings_tagline_required check (length(trim(tagline)) > 0),
  founded_year integer not null constraint site_settings_founded_valid check (founded_year between 1900 and 2100),
  email text not null constraint site_settings_email_format check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text,
  mailing_address text not null constraint site_settings_address_required check (length(trim(mailing_address)) > 0),
  facebook_url text not null constraint site_settings_facebook_url check (facebook_url ~* '^https?://\S+$'),
  instagram_url text not null constraint site_settings_instagram_url check (instagram_url ~* '^https?://\S+$'),
  site_url text not null constraint site_settings_site_url check (site_url ~* '^https?://\S+$'),
  -- Name and term come from the committee row; RESTRICT stops the sitting president being deleted.
  president_member_id uuid not null references public.committee_members (id) on delete restrict,
  president_photo_url text, -- only when the home page uses a different portrait from the committee one
  president_opening text not null constraint site_settings_opening_required check (length(trim(president_opening)) > 0),
  president_summary text not null constraint site_settings_summary_required check (length(trim(president_summary)) > 0),
  president_message text,
  donation_suggested_cad integer[] not null default '{}' constraint site_settings_donations_positive check (0 < all (donation_suggested_cad)),
  donation_payment_url text constraint site_settings_donation_url check (donation_payment_url ~* '^https?://\S+$'),
  debit_only_note boolean not null default false,
  benefits_pending_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists site_settings_president_idx on public.site_settings (president_member_id);

-- Home page slideshow.
create table if not exists public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  year integer not null constraint hero_slides_year_valid check (year between 1971 and 2100),
  title text not null constraint hero_slides_title_required check (length(trim(title)) > 0),
  image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null constraint events_slug_key unique constraint events_slug_format check (slug ~ '^[a-z0-9-]+$'),
  title text not null constraint events_title_required check (length(trim(title)) >= 2),
  event_date date, -- null while the date is to be announced
  date_hint text, -- e.g. 'April 2027' while event_date is null
  start_time time,
  end_time time, -- no ordering check: garba nights run past midnight
  venue text not null constraint events_venue_required check (length(trim(venue)) > 0),
  address text not null constraint events_address_required check (length(trim(address)) > 0),
  map_url text constraint events_map_url check (map_url ~* '^https?://\S+$'),
  image_url text,
  description text,
  register_url text constraint events_register_url check (register_url ~* '^https?://\S+$'),
  members_only boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists events_date_idx on public.events (event_date);

-- Membership and sponsorship tiers. code is the short ID used inside the site ('family', 'gold').
create table if not exists public.price_tiers (
  id uuid primary key default gen_random_uuid(),
  code text not null constraint price_tiers_code_key unique constraint price_tiers_code_format check (code ~ '^[a-z0-9-]+$'),
  kind text not null constraint price_tiers_kind_valid check (kind in ('membership', 'sponsorship')),
  name text not null constraint price_tiers_name_required check (length(trim(name)) > 0),
  price_cad integer not null constraint price_tiers_price_positive check (price_cad > 0),
  period text not null constraint price_tiers_period_valid check (period in ('year', 'event')),
  covers text,
  benefits text[] not null default '{}',
  payment_url text not null constraint price_tiers_payment_url check (payment_url ~* '^https?://\S+$'),
  featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Lets sponsors reference (id, kind) so a sponsor can only point at a sponsorship tier.
  constraint price_tiers_id_kind_key unique (id, kind)
);

create table if not exists public.sponsors (
  id uuid primary key default gen_random_uuid(),
  name text not null constraint sponsors_name_required check (length(trim(name)) > 0),
  tier_id uuid not null,
  tier_kind text not null default 'sponsorship' constraint sponsors_tier_is_sponsorship check (tier_kind = 'sponsorship'),
  logo_url text,
  website_url text constraint sponsors_website_url check (website_url ~* '^https?://\S+$'),
  term text not null constraint sponsors_term_required check (length(trim(term)) > 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- RESTRICT: a tier that sponsors use cannot be deleted or turned into a membership tier.
  constraint sponsors_tier_fkey foreign key (tier_id, tier_kind)
    references public.price_tiers (id, kind) on update restrict on delete restrict
);
create index if not exists sponsors_tier_idx on public.sponsors (tier_id, tier_kind);

-- Photo albums.
create table if not exists public.galleries (
  id uuid primary key default gen_random_uuid(),
  slug text not null constraint galleries_slug_key unique constraint galleries_slug_format check (slug ~ '^[a-z0-9-]+$'),
  title text not null constraint galleries_title_required check (length(trim(title)) > 0),
  year integer not null constraint galleries_year_valid check (year between 1971 and 2100),
  cover_url text,
  video_url text constraint galleries_video_url check (video_url ~* '^https?://\S+$'),
  placeholder_count integer constraint galleries_placeholder_count_valid check (placeholder_count >= 0), -- placeholders until photos are uploaded
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists galleries_year_idx on public.galleries (year desc);

-- Photos belong to their album and go with it (CASCADE).
create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  gallery_id uuid not null references public.galleries (id) on delete cascade,
  image_url text not null constraint gallery_photos_url_required check (length(trim(image_url)) > 0),
  sort_order integer not null,
  created_at timestamptz not null default now(),
  constraint gallery_photos_order_key unique (gallery_id, sort_order) -- also indexes gallery_id
);

create table if not exists public.legal_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null constraint legal_pages_slug_key unique constraint legal_pages_slug_valid check (slug in ('disclaimer', 'privacy')),
  title text not null constraint legal_pages_title_required check (length(trim(title)) > 0),
  intro text not null constraint legal_pages_intro_required check (length(trim(intro)) > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Sections belong to their page and go with it (CASCADE).
create table if not exists public.legal_sections (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.legal_pages (id) on delete cascade,
  heading text not null constraint legal_sections_heading_required check (length(trim(heading)) > 0),
  paragraphs text[] not null default '{}',
  sort_order integer not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint legal_sections_order_key unique (page_id, sort_order) -- also indexes page_id
);

-- updated_at on every table that has it.
drop trigger if exists committee_members_updated_at on public.committee_members;
create trigger committee_members_updated_at before update on public.committee_members for each row execute function public.set_updated_at();
drop trigger if exists site_settings_updated_at on public.site_settings;
create trigger site_settings_updated_at before update on public.site_settings for each row execute function public.set_updated_at();
drop trigger if exists hero_slides_updated_at on public.hero_slides;
create trigger hero_slides_updated_at before update on public.hero_slides for each row execute function public.set_updated_at();
drop trigger if exists events_updated_at on public.events;
create trigger events_updated_at before update on public.events for each row execute function public.set_updated_at();
drop trigger if exists price_tiers_updated_at on public.price_tiers;
create trigger price_tiers_updated_at before update on public.price_tiers for each row execute function public.set_updated_at();
drop trigger if exists sponsors_updated_at on public.sponsors;
create trigger sponsors_updated_at before update on public.sponsors for each row execute function public.set_updated_at();
drop trigger if exists galleries_updated_at on public.galleries;
create trigger galleries_updated_at before update on public.galleries for each row execute function public.set_updated_at();
drop trigger if exists legal_pages_updated_at on public.legal_pages;
create trigger legal_pages_updated_at before update on public.legal_pages for each row execute function public.set_updated_at();
drop trigger if exists legal_sections_updated_at on public.legal_sections;
create trigger legal_sections_updated_at before update on public.legal_sections for each row execute function public.set_updated_at();

-- Every change to a content table goes into audit_log.
drop trigger if exists committee_members_audit on public.committee_members;
create trigger committee_members_audit after insert or update or delete on public.committee_members for each row execute function public.write_audit();
drop trigger if exists site_settings_audit on public.site_settings;
create trigger site_settings_audit after insert or update or delete on public.site_settings for each row execute function public.write_audit();
drop trigger if exists hero_slides_audit on public.hero_slides;
create trigger hero_slides_audit after insert or update or delete on public.hero_slides for each row execute function public.write_audit();
drop trigger if exists events_audit on public.events;
create trigger events_audit after insert or update or delete on public.events for each row execute function public.write_audit();
drop trigger if exists price_tiers_audit on public.price_tiers;
create trigger price_tiers_audit after insert or update or delete on public.price_tiers for each row execute function public.write_audit();
drop trigger if exists sponsors_audit on public.sponsors;
create trigger sponsors_audit after insert or update or delete on public.sponsors for each row execute function public.write_audit();
drop trigger if exists galleries_audit on public.galleries;
create trigger galleries_audit after insert or update or delete on public.galleries for each row execute function public.write_audit();
drop trigger if exists gallery_photos_audit on public.gallery_photos;
create trigger gallery_photos_audit after insert or update or delete on public.gallery_photos for each row execute function public.write_audit();
drop trigger if exists legal_pages_audit on public.legal_pages;
create trigger legal_pages_audit after insert or update or delete on public.legal_pages for each row execute function public.write_audit();
drop trigger if exists legal_sections_audit on public.legal_sections;
create trigger legal_sections_audit after insert or update or delete on public.legal_sections for each row execute function public.write_audit();
