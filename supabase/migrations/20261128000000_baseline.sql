-- Brahmin Samaj of Ontario: database for the website admin portal.
-- Run once in Supabase → SQL Editor. Then run supabase/seed.sql to load today's content.

-- 1. Content: one row per section (events, committee, sponsors, galleries, pricing, site, legal).
create table if not exists public.content (
  key text primary key check (key in ('events','committee','sponsors','galleries','pricing','site','legal')),
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

-- 2. Who may edit: committee members' emails. Add people here (or from Table Editor).
create table if not exists public.admins (
  email text primary key check (email = lower(email)),
  role text not null default 'editor' check (role in ('admin','editor')),
  added_at timestamptz not null default now()
);

-- 3. History: every save is kept, so a mistake can be rolled back.
create table if not exists public.content_history (
  id bigint generated always as identity primary key,
  key text not null,
  data jsonb not null,
  saved_at timestamptz not null default now(),
  saved_by text
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where email = lower(auth.jwt() ->> 'email'));
$$;

create or replace function public.keep_history() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.content_history (key, data, saved_by) values (new.key, new.data, new.updated_by);
  return new;
end $$;
drop trigger if exists content_history_trg on public.content;
create trigger content_history_trg after insert or update on public.content
  for each row execute function public.keep_history();

-- Row-level security: anyone may read the website content; only listed admins may change it.
alter table public.content enable row level security;
alter table public.admins enable row level security;
alter table public.content_history enable row level security;

-- Table access. Newer Supabase projects grant nothing on new tables by default, so the
-- policies below only take effect once these are in place. RLS still limits the rows.
grant select on public.content to anon, authenticated;
grant insert, update on public.content to authenticated;
grant select on public.admins to authenticated;
grant select on public.content_history to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "content is public" on public.content;
create policy "content is public" on public.content for select using (true);
drop policy if exists "admins write content" on public.content;
create policy "admins write content" on public.content for insert with check (public.is_admin());
drop policy if exists "admins update content" on public.content;
create policy "admins update content" on public.content for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins see admin list" on public.admins;
create policy "admins see admin list" on public.admins for select using (public.is_admin());

drop policy if exists "admins read history" on public.content_history;
create policy "admins read history" on public.content_history for select using (public.is_admin());

-- 4. Photo storage: public to read, only admins may upload or delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg','image/png','image/webp','image/gif','image/svg+xml'])
on conflict (id) do nothing;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media admin upload" on storage.objects;
create policy "media admin upload" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

-- 5. First admin. Replace with a real committee email, then add others the same way.
-- insert into public.admins (email, role) values ('someone@example.com', 'admin');
