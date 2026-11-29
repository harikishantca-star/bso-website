-- Security and integrity tests. Run in Supabase → SQL Editor after the migrations and seed.
-- Acts as a visitor, a signed-in non-admin and an admin. Everything runs in one transaction
-- that is rolled back at the end, so no data changes. A failure stops with "FAIL: ...";
-- success ends with the row "All database tests passed".

begin;

insert into public.admins (email, role) values ('rls-test-admin@example.com', 'admin') on conflict (email) do nothing;

do $t$ begin
  if not exists (select 1 from public.site_settings) then
    raise exception 'FAIL: the database has no content. Run the copy migration or seed.sql first.';
  end if;
end $t$;

------------------------------------------------------------------ visitor (anon)
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

do $t$
declare v jsonb := public.get_site_content();
begin
  if (select count(*) from jsonb_object_keys(v)) <> 7 then raise exception 'FAIL: visitor should get all 7 sections, got %', (select array_agg(k) from jsonb_object_keys(v) k); end if;
  if jsonb_array_length(v -> 'events') <> (select count(*) from public.events) then raise exception 'FAIL: visitor sees a different number of events'; end if;
  raise notice 'pass: visitor reads all content';
end $t$;

do $t$ begin
  perform 1 from public.admins;
  raise exception 'FAIL: visitor could read admins';
exception when insufficient_privilege then raise notice 'pass: visitor cannot read admins';
end $t$;

do $t$ begin
  perform 1 from public.audit_log;
  raise exception 'FAIL: visitor could read audit_log';
exception when insufficient_privilege then raise notice 'pass: visitor cannot read audit_log';
end $t$;

do $t$ begin
  insert into public.events (slug, title, venue, address) values ('rls-visitor', 'Visitor event', 'x', 'y');
  raise exception 'FAIL: visitor could insert an event';
exception when insufficient_privilege then raise notice 'pass: visitor cannot insert';
end $t$;

do $t$ begin
  perform public.save_section('events', '[]');
  raise exception 'FAIL: visitor could call save_section';
exception when insufficient_privilege then raise notice 'pass: visitor cannot call save_section';
end $t$;

reset role;

------------------------------------------------------------------ signed in, not an admin
set local role authenticated;
select set_config('request.jwt.claims', '{"role":"authenticated","email":"not-an-admin@example.com"}', true);

do $t$
declare n int;
begin
  if public.is_admin() then raise exception 'FAIL: non-admin is treated as admin'; end if;
  if not exists (select 1 from public.events) then raise exception 'FAIL: non-admin cannot read events'; end if;

  begin
    insert into public.events (slug, title, venue, address) values ('rls-nonadmin', 'Non-admin event', 'x', 'y');
    raise exception 'FAIL: non-admin could insert an event';
  exception when insufficient_privilege then null; -- new row violates row-level security policy
  end;

  update public.events set title = 'Changed by non-admin';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FAIL: non-admin updated % events', n; end if;

  delete from public.events where true;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FAIL: non-admin deleted % events', n; end if;

  begin
    perform public.save_section('events', '[]');
    raise exception 'FAIL: non-admin could save a section';
  exception when insufficient_privilege then null;
  end;

  if exists (select 1 from public.admins) then raise exception 'FAIL: non-admin can see the admin list'; end if;
  if exists (select 1 from public.audit_log) then raise exception 'FAIL: non-admin can see the audit log'; end if;
  if public.get_section_meta() <> '{}'::jsonb then raise exception 'FAIL: non-admin sees save history'; end if;
  raise notice 'pass: non-admin can read content but change nothing';
end $t$;

reset role;

------------------------------------------------------------------ admin
set local role authenticated;
select set_config('request.jwt.claims', '{"role":"authenticated","email":"rls-test-admin@example.com"}', true);

-- Saving unchanged content returns it unchanged and writes nothing to the change log.
do $t$
declare
  k text;
  before jsonb;
  after jsonb;
  log_count bigint := (select count(*) from public.audit_log);
begin
  if not public.is_admin() then raise exception 'FAIL: test admin is not recognised'; end if;
  foreach k in array array['committee', 'site', 'pricing', 'sponsors', 'events', 'galleries', 'legal'] loop
    before := public.get_site_content() -> k;
    after := public.save_section(k, before);
    if after is distinct from before then raise exception 'FAIL: saving % unchanged altered it', k; end if;
  end loop;
  if (select count(*) from public.audit_log) <> log_count then raise exception 'FAIL: unchanged saves wrote to the change log'; end if;
  raise notice 'pass: round trip of every section is exact and logs nothing';
end $t$;

-- A real edit is saved, logged with the section and the admin's email, and shows in the meta.
do $t$
declare
  ev jsonb := public.get_site_content() -> 'events';
  saved jsonb;
begin
  ev := jsonb_set(ev, '{0,title}', '"RLS test title"');
  saved := public.save_section('events', ev);
  if saved #>> '{0,title}' <> 'RLS test title' then raise exception 'FAIL: event edit not saved'; end if;
  if not exists (select 1 from public.audit_log where section = 'events' and action = 'update'
                 and changed_by = 'rls-test-admin@example.com' and new_data ->> 'title' = 'RLS test title') then
    raise exception 'FAIL: event edit not in the change log';
  end if;
  if public.get_section_meta() #>> '{events,updatedBy}' <> 'rls-test-admin@example.com' then raise exception 'FAIL: section meta not updated'; end if;

  -- Adding (no id) and removing items.
  saved := public.save_section('events', saved || jsonb_build_array(jsonb_build_object(
    'slug', 'rls-new-event', 'title', 'RLS new event', 'date', '2030-01-01', 'venue', 'Hall', 'address', 'Toronto', 'membersOnly', true)));
  if not exists (select 1 from public.events where slug = 'rls-new-event') then raise exception 'FAIL: new event not added'; end if;
  saved := public.save_section('events', (select jsonb_agg(e) from jsonb_array_elements(saved) e where e ->> 'slug' <> 'rls-new-event'));
  if exists (select 1 from public.events where slug = 'rls-new-event') then raise exception 'FAIL: removed event still there'; end if;
  -- The logo: saved, served to the site, and removed again.
  saved := public.save_section('site', (public.get_site_content() -> 'site') || '{"logo":"https://example.com/logo.svg"}');
  if saved ->> 'logo' is distinct from 'https://example.com/logo.svg'
     or public.get_site_content() #>> '{site,logo}' is distinct from 'https://example.com/logo.svg' then
    raise exception 'FAIL: logo not saved';
  end if;
  saved := public.save_section('site', saved - 'logo');
  if saved ? 'logo' then raise exception 'FAIL: logo not removed'; end if;
  raise notice 'pass: admin edits, adds and removes, and every change is logged';
end $t$;

-- Bad input is refused by the database, not only by the browser.
do $t$
declare ev jsonb := public.get_site_content() -> 'events';
begin
  begin
    perform public.save_section('events', jsonb_set(ev, '{0,slug}', '"Not A Slug"'));
    raise exception 'FAIL: bad web address accepted';
  exception when check_violation then null;
  end;
  begin
    perform public.save_section('events', ev || jsonb_build_array((ev -> 0) - 'id'));
    raise exception 'FAIL: duplicate web address accepted';
  exception when unique_violation then null; when cardinality_violation then null;
  end;
  begin
    perform public.save_section('events', jsonb_set(ev, '{0,registerUrl}', '"not a link"'));
    raise exception 'FAIL: bad link accepted';
  exception when check_violation then null;
  end;
  begin
    perform public.save_section('pricing', jsonb_set(public.get_site_content() -> 'pricing', '{memberships,0,priceCad}', '0'));
    raise exception 'FAIL: price of 0 accepted';
  exception when check_violation then null;
  end;
  begin
    perform public.save_section('sponsors', '[{"name":"X","tier":"family","term":"2027"}]');
    raise exception 'FAIL: sponsor on a membership tier accepted';
  exception when foreign_key_violation then null;
  end;
  begin
    perform public.save_section('nonsense', '[]');
    raise exception 'FAIL: unknown section accepted';
  exception when invalid_parameter_value then null;
  end;
  raise notice 'pass: invalid input is refused';
end $t$;

-- Relationships hold.
do $t$
declare
  president text := public.get_site_content() #>> '{site,president,name}';
  gal jsonb;
  gal_id uuid;
begin
  begin
    perform public.save_section('committee',
      (select coalesce(jsonb_agg(m), '[]') from jsonb_array_elements(public.get_site_content() -> 'committee') m where m ->> 'name' <> president));
    raise exception 'FAIL: the sitting President could be removed';
  exception when foreign_key_violation then null;
  end;

  if exists (select 1 from public.sponsors) then
    begin
      delete from public.price_tiers where id = (select tier_id from public.sponsors limit 1);
      raise exception 'FAIL: a tier with sponsors could be deleted';
    -- PostgreSQL 17+ reports RESTRICT as restrict_violation; earlier versions as foreign_key_violation.
    exception when restrict_violation or foreign_key_violation then null;
    end;
  end if;

  -- Removing an album removes its photos.
  gal := public.save_section('galleries', (public.get_site_content() -> 'galleries') || '[{"slug":"rls-album","title":"RLS album","year":2030,"photos":["https://example.com/a.jpg","https://example.com/b.jpg"]}]');
  select id into gal_id from public.galleries where slug = 'rls-album';
  if (select count(*) from public.gallery_photos where gallery_id = gal_id) <> 2 then raise exception 'FAIL: album photos not saved'; end if;
  perform public.save_section('galleries', (select jsonb_agg(g) from jsonb_array_elements(gal) g where g ->> 'slug' <> 'rls-album'));
  if exists (select 1 from public.gallery_photos where gallery_id = gal_id) then raise exception 'FAIL: photos outlived their album'; end if;
  raise notice 'pass: relationships hold';
end $t$;

-- Even admins cannot write the change log or the admin list through the API.
do $t$ begin
  begin
    insert into public.audit_log (table_name, record_id, action, changed_by) values ('x', 'x', 'insert', 'x');
    raise exception 'FAIL: admin could write the change log';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.admins (email) values ('sneaky@example.com');
    raise exception 'FAIL: admin could add admins through the API';
  exception when insufficient_privilege then null;
  end;
  raise notice 'pass: change log and admin list are read-only through the API';
end $t$;

reset role;

select 'All database tests passed' as result;
rollback;
