-- Who may do what. Grants give a role access to a table at all; row-level security then
-- decides row by row. Visitors read published content; only listed admins change it.

do $$
declare
  t text;
begin
  foreach t in array array[
    'committee_members', 'site_settings', 'hero_slides', 'events', 'price_tiers',
    'sponsors', 'galleries', 'gallery_photos', 'legal_pages', 'legal_sections'
  ] loop
    execute format('alter table public.%I enable row level security', t);

    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);

    execute format('drop policy if exists %I on public.%I', t || ' is public', t);
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', t || ' is public', t);

    execute format('drop policy if exists %I on public.%I', 'admins insert ' || t, t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.is_admin())', 'admins insert ' || t, t);

    execute format('drop policy if exists %I on public.%I', 'admins update ' || t, t);
    execute format('create policy %I on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())', 'admins update ' || t, t);

    execute format('drop policy if exists %I on public.%I', 'admins delete ' || t, t);
    execute format('create policy %I on public.%I for delete to authenticated using (public.is_admin())', 'admins delete ' || t, t);
  end loop;
end $$;

-- The change log: admins can read it; nobody writes to it except the audit trigger.
alter table public.audit_log enable row level security;
revoke all on public.audit_log from anon, authenticated;
grant select on public.audit_log to authenticated;
drop policy if exists "admins read audit log" on public.audit_log;
create policy "admins read audit log" on public.audit_log for select to authenticated using (public.is_admin());
