-- Copies today's content from the old `content` table into the new tables.
-- Safe to run more than once: it does nothing once site_settings has a row.
-- Nothing is deleted; `content` and `content_history` stay as a backup.

do $$
declare
  v_key text;
  v_row record;
begin
  if exists (select 1 from public.site_settings) then
    raise notice 'Content already copied; nothing to do';
    return;
  end if;
  if to_regclass('public.content') is null or not exists (select 1 from public.content) then
    raise notice 'No old content to copy; load supabase/seed.sql instead';
    return;
  end if;

  -- Dependency order: the President must exist before site settings, and tiers before sponsors.
  foreach v_key in array array['committee', 'site', 'pricing', 'sponsors', 'events', 'galleries', 'legal'] loop
    select data, updated_by into v_row from public.content where key = v_key;
    if found then
      perform set_config('bso.actor', coalesce(v_row.updated_by, 'copied from content table'), true);
      perform public.save_section(v_key, v_row.data);
    end if;
  end loop;
  perform set_config('bso.actor', '', true);
end $$;
