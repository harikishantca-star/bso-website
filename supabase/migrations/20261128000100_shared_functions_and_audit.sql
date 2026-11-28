-- Shared helpers and the change log that every content table writes to.

-- Keeps updated_at current on every update.
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- One row per insert, update or delete on a content table, with the data before and after.
-- Replaces content_history (whole-section copies) with row-level history.
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  table_name text not null,
  record_id text not null,
  action text not null check (action in ('insert', 'update', 'delete')),
  -- The admin portal section the change was saved from; null for direct SQL edits.
  section text check (section in ('events', 'committee', 'sponsors', 'galleries', 'pricing', 'site', 'legal')),
  old_data jsonb,
  new_data jsonb,
  changed_by text not null,
  changed_at timestamptz not null default now()
);

create index if not exists audit_log_record_idx on public.audit_log (table_name, record_id, changed_at desc);
create index if not exists audit_log_section_idx on public.audit_log (section, changed_at desc) where section is not null;

-- Runs as the table owner so the log can be written although no user may write to it.
-- changed_by prefers the signed-in email; bso.actor names the source of SQL-editor imports.
create or replace function public.write_audit() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_old jsonb := case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end;
  v_new jsonb := case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end;
begin
  insert into public.audit_log (table_name, record_id, action, section, old_data, new_data, changed_by)
  values (
    tg_table_name,
    coalesce(v_new, v_old) ->> 'id',
    lower(tg_op),
    nullif(current_setting('bso.section', true), ''),
    v_old,
    v_new,
    coalesce(auth.jwt() ->> 'email', nullif(current_setting('bso.actor', true), ''), current_user)
  );
  return null;
end $$;
