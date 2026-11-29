-- Makes access the same in every Supabase project. Some projects (and the local CLI stack) give
-- anon and authenticated full rights on every new table and function through default privileges;
-- newer hosted projects give none. RLS hid the rows either way; this also closes the tables.
-- The old `content` table is left as it is, so a site deployed before the switch keeps working.

-- Only admins may see the admin list, through the "admins see admin list" policy. Nobody may change it through the API.
revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;

-- Old whole-section history: read-only for admins, through the "admins read history" policy.
revoke all on public.content_history from anon, authenticated;
grant select on public.content_history to authenticated;

-- Functions: saving and the save history are for signed-in users only (and then only admins).
revoke all on function public.save_section(text, jsonb) from anon;
revoke all on function public.get_section_meta() from anon;
