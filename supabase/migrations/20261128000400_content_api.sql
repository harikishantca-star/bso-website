-- The two calls the website uses, so pages keep the content shape they already understand:
--   get_site_content()          everything the public site needs, in one request
--   save_section(key, data)     the admin portal's Save for one section, in one transaction
-- Both run with the caller's own rights (security invoker), so grants and RLS still apply.

-- Returns { events, committee, sponsors, galleries, pricing, site, legal } in the same JSON shape
-- as src/content/*.json, plus an "id" on list items. Empty object until the database is seeded,
-- so the site falls back to its built-in content.
create or replace function public.get_site_content() returns jsonb
language sql stable security invoker set search_path = public as $$
  with
  s as (select * from site_settings where id = 1),
  president as (select m.* from committee_members m join s on m.id = s.president_member_id),
  tiers as (
    select p.kind, coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
      'id', p.code, 'name', p.name, 'priceCad', p.price_cad, 'period', p.period, 'covers', p.covers,
      'benefits', to_jsonb(p.benefits), 'paymentUrl', p.payment_url, 'featured', p.featured
    )) order by p.sort_order), '[]') as list
    from price_tiers p group by p.kind
  ),
  pages as (
    select lp.slug, jsonb_build_object(
      'title', lp.title, 'intro', lp.intro,
      'sections', coalesce((
        select jsonb_agg(jsonb_build_array(ls.heading, to_jsonb(ls.paragraphs)) order by ls.sort_order)
        from legal_sections ls where ls.page_id = lp.id
      ), '[]')
    ) as doc
    from legal_pages lp
  )
  select case when not exists (select 1 from s) then '{}'::jsonb else jsonb_build_object(
    'events', coalesce((
      select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
        'id', e.id, 'slug', e.slug, 'title', e.title, 'dateHint', e.date_hint,
        'startTime', to_char(e.start_time, 'HH24:MI'), 'endTime', to_char(e.end_time, 'HH24:MI'),
        'venue', e.venue, 'address', e.address, 'mapUrl', e.map_url, 'image', e.image_url,
        'description', e.description, 'registerUrl', e.register_url, 'membersOnly', e.members_only
      )) || jsonb_build_object('date', to_char(e.event_date, 'YYYY-MM-DD')) order by e.sort_order)
      from events e
    ), '[]'),
    'committee', coalesce((
      select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
        'id', c.id, 'name', c.name, 'role', c.role, 'group', c.member_group, 'photo', c.photo_url,
        'email', c.email, 'phone', c.phone, 'term', c.term, 'order', c.display_order
      )) order by c.sort_order)
      from committee_members c
    ), '[]'),
    'sponsors', coalesce((
      select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
        'id', sp.id, 'name', sp.name, 'tier', p.code, 'logo', sp.logo_url, 'websiteUrl', sp.website_url, 'term', sp.term
      )) order by sp.sort_order)
      from sponsors sp join price_tiers p on p.id = sp.tier_id
    ), '[]'),
    'galleries', coalesce((
      select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
        'id', g.id, 'slug', g.slug, 'title', g.title, 'year', g.year, 'cover', g.cover_url,
        'photos', coalesce((select jsonb_agg(gp.image_url order by gp.sort_order) from gallery_photos gp where gp.gallery_id = g.id), '[]'),
        'photoCount', g.placeholder_count, 'videoUrl', g.video_url
      )) order by g.sort_order)
      from galleries g
    ), '[]'),
    'pricing', (
      select jsonb_build_object(
        'memberships', coalesce((select list from tiers where kind = 'membership'), '[]'),
        'sponsorships', coalesce((select list from tiers where kind = 'sponsorship'), '[]'),
        'donation', jsonb_strip_nulls(jsonb_build_object('suggested', to_jsonb(s.donation_suggested_cad), 'paymentUrl', s.donation_payment_url)),
        'debitOnlyNote', s.debit_only_note,
        'benefitsPendingNote', s.benefits_pending_note
      ) from s
    ),
    'site', (
      select jsonb_strip_nulls(jsonb_build_object(
        'name', s.name, 'tagline', s.tagline, 'founded', s.founded_year, 'email', s.email, 'phone', s.phone,
        'mailingAddress', s.mailing_address,
        'social', jsonb_build_object('facebook', s.facebook_url, 'instagram', s.instagram_url),
        'heroSlides', coalesce((
          select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('year', h.year, 'title', h.title, 'image', h.image_url)) order by h.sort_order)
          from hero_slides h
        ), '[]'),
        'president', (
          select jsonb_build_object(
            'name', pr.name, 'term', replace(pr.term, '-', '–'), 'photo', coalesce(s.president_photo_url, pr.photo_url),
            'opening', s.president_opening, 'summary', s.president_summary, 'message', s.president_message
          ) from president pr
        ),
        'siteUrl', s.site_url
      )) from s
    ),
    'legal', jsonb_strip_nulls(jsonb_build_object(
      'disclaimer', (select doc from pages where slug = 'disclaimer'),
      'privacy', (select doc from pages where slug = 'privacy')
    ))
  ) end
$$;

-- Saves one section from the admin portal: updates rows that changed, adds new ones and removes
-- ones no longer in the list, all or nothing. Items are matched by "id", or by their web address
-- (events, albums) or code (price tiers) when they have none. Rows that did not change are left
-- alone, so the change log only shows real edits. Returns the section as get_site_content() does.
create or replace function public.save_section(p_key text, p_data jsonb) returns jsonb
language plpgsql security invoker set search_path = public as $$
declare
  v_items jsonb;
  v_ids uuid[];
  v_bad text;
  v_president uuid;
  v_page jsonb;
  v_page_id uuid;
  v_slug text;
  g record;
begin
  -- RLS would block the writes anyway; this gives non-admins a clear message instead.
  if current_user in ('anon', 'authenticated') and not public.is_admin() then
    raise exception 'Only people on the BSO admin list can save changes' using errcode = '42501';
  end if;
  if p_key is null or p_key not in ('events', 'committee', 'sponsors', 'galleries', 'pricing', 'site', 'legal') then
    raise exception 'Unknown section "%"', p_key using errcode = '22023';
  end if;
  if jsonb_typeof(p_data) is distinct from (case when p_key in ('pricing', 'site', 'legal') then 'object' else 'array' end) then
    raise exception 'The % section must be sent as a JSON %', p_key,
      case when p_key in ('pricing', 'site', 'legal') then 'object' else 'list' end using errcode = '22023';
  end if;
  -- Tags this transaction's audit rows with the section (read by write_audit).
  perform set_config('bso.section', p_key, true);

  case p_key
  when 'events' then
    select v ->> 'slug' into v_bad from jsonb_array_elements(p_data) v group by v ->> 'slug' having count(*) > 1 limit 1;
    if found then raise exception 'Two items use the web address "%". Each needs its own.', v_bad using errcode = '23505'; end if;
    select coalesce(jsonb_agg(a.v || jsonb_build_object('id', coalesce(
             nullif(a.v ->> 'id', '')::uuid,
             (select x.id from events x where x.slug = a.v ->> 'slug'),
             gen_random_uuid()), '_pos', a.ord - 1) order by a.ord), '[]')
      into v_items from jsonb_array_elements(p_data) with ordinality a(v, ord);
    select array_agg((v ->> 'id')::uuid) into v_ids from jsonb_array_elements(v_items) v;

    if (select count(distinct v ->> 'id') from jsonb_array_elements(v_items) v) <> jsonb_array_length(v_items) then
      raise exception 'The same item appears twice in the list' using errcode = '23505';
    end if;
    delete from events where id <> all (coalesce(v_ids, '{}'));
    insert into events as t (id, slug, title, event_date, date_hint, start_time, end_time, venue, address,
                             map_url, image_url, description, register_url, members_only, sort_order)
    select (v ->> 'id')::uuid, v ->> 'slug', v ->> 'title', nullif(v ->> 'date', '')::date, nullif(v ->> 'dateHint', ''),
           nullif(v ->> 'startTime', '')::time, nullif(v ->> 'endTime', '')::time, v ->> 'venue', v ->> 'address',
           nullif(v ->> 'mapUrl', ''), nullif(v ->> 'image', ''), nullif(v ->> 'description', ''), nullif(v ->> 'registerUrl', ''),
           coalesce((v ->> 'membersOnly')::boolean, true), (v ->> '_pos')::int
    from jsonb_array_elements(v_items) v
    on conflict (id) do update set
      slug = excluded.slug, title = excluded.title, event_date = excluded.event_date, date_hint = excluded.date_hint,
      start_time = excluded.start_time, end_time = excluded.end_time, venue = excluded.venue, address = excluded.address,
      map_url = excluded.map_url, image_url = excluded.image_url, description = excluded.description,
      register_url = excluded.register_url, members_only = excluded.members_only, sort_order = excluded.sort_order
    where (t.slug, t.title, t.event_date, t.date_hint, t.start_time, t.end_time, t.venue, t.address, t.map_url,
           t.image_url, t.description, t.register_url, t.members_only, t.sort_order)
      is distinct from (excluded.slug, excluded.title, excluded.event_date, excluded.date_hint, excluded.start_time,
           excluded.end_time, excluded.venue, excluded.address, excluded.map_url, excluded.image_url,
           excluded.description, excluded.register_url, excluded.members_only, excluded.sort_order);

  when 'committee' then
    select coalesce(jsonb_agg(a.v || jsonb_build_object('id', coalesce(nullif(a.v ->> 'id', '')::uuid, gen_random_uuid()),
             '_pos', a.ord - 1) order by a.ord), '[]')
      into v_items from jsonb_array_elements(p_data) with ordinality a(v, ord);
    select array_agg((v ->> 'id')::uuid) into v_ids from jsonb_array_elements(v_items) v;

    select m.name into v_bad from site_settings s join committee_members m on m.id = s.president_member_id
      where m.id <> all (coalesce(v_ids, '{}'));
    if v_bad is not null then
      raise exception '% is the President on the Home and site settings page. Choose the new President there before removing them here.', v_bad
        using errcode = '23503';
    end if;

    if (select count(distinct v ->> 'id') from jsonb_array_elements(v_items) v) <> jsonb_array_length(v_items) then
      raise exception 'The same item appears twice in the list' using errcode = '23505';
    end if;
    delete from committee_members where id <> all (coalesce(v_ids, '{}'));
    insert into committee_members as t (id, name, role, member_group, term, photo_url, email, phone, display_order, sort_order)
    select (v ->> 'id')::uuid, v ->> 'name', v ->> 'role', v ->> 'group', v ->> 'term', nullif(v ->> 'photo', ''),
           nullif(v ->> 'email', ''), nullif(v ->> 'phone', ''), coalesce((v ->> 'order')::int, 0), (v ->> '_pos')::int
    from jsonb_array_elements(v_items) v
    on conflict (id) do update set
      name = excluded.name, role = excluded.role, member_group = excluded.member_group, term = excluded.term,
      photo_url = excluded.photo_url, email = excluded.email, phone = excluded.phone,
      display_order = excluded.display_order, sort_order = excluded.sort_order
    where (t.name, t.role, t.member_group, t.term, t.photo_url, t.email, t.phone, t.display_order, t.sort_order)
      is distinct from (excluded.name, excluded.role, excluded.member_group, excluded.term, excluded.photo_url,
           excluded.email, excluded.phone, excluded.display_order, excluded.sort_order);

  when 'sponsors' then
    select v ->> 'tier' into v_bad from jsonb_array_elements(p_data) v
      where not exists (select 1 from price_tiers p where p.kind = 'sponsorship' and p.code = v ->> 'tier') limit 1;
    if found then
      raise exception 'There is no sponsorship tier "%". Add it under Prices and payments first.', coalesce(v_bad, '(empty)')
        using errcode = '23503';
    end if;

    select coalesce(jsonb_agg(a.v || jsonb_build_object('id', coalesce(nullif(a.v ->> 'id', '')::uuid, gen_random_uuid()),
             '_pos', a.ord - 1) order by a.ord), '[]')
      into v_items from jsonb_array_elements(p_data) with ordinality a(v, ord);
    select array_agg((v ->> 'id')::uuid) into v_ids from jsonb_array_elements(v_items) v;

    if (select count(distinct v ->> 'id') from jsonb_array_elements(v_items) v) <> jsonb_array_length(v_items) then
      raise exception 'The same item appears twice in the list' using errcode = '23505';
    end if;
    delete from sponsors where id <> all (coalesce(v_ids, '{}'));
    insert into sponsors as t (id, name, tier_id, logo_url, website_url, term, sort_order)
    select (v ->> 'id')::uuid, v ->> 'name',
           (select p.id from price_tiers p where p.kind = 'sponsorship' and p.code = v ->> 'tier'),
           nullif(v ->> 'logo', ''), nullif(v ->> 'websiteUrl', ''), v ->> 'term', (v ->> '_pos')::int
    from jsonb_array_elements(v_items) v
    on conflict (id) do update set
      name = excluded.name, tier_id = excluded.tier_id, logo_url = excluded.logo_url,
      website_url = excluded.website_url, term = excluded.term, sort_order = excluded.sort_order
    where (t.name, t.tier_id, t.logo_url, t.website_url, t.term, t.sort_order)
      is distinct from (excluded.name, excluded.tier_id, excluded.logo_url, excluded.website_url, excluded.term, excluded.sort_order);

  when 'galleries' then
    select v ->> 'slug' into v_bad from jsonb_array_elements(p_data) v group by v ->> 'slug' having count(*) > 1 limit 1;
    if found then raise exception 'Two items use the web address "%". Each needs its own.', v_bad using errcode = '23505'; end if;
    select coalesce(jsonb_agg(a.v || jsonb_build_object('id', coalesce(
             nullif(a.v ->> 'id', '')::uuid,
             (select x.id from galleries x where x.slug = a.v ->> 'slug'),
             gen_random_uuid()), '_pos', a.ord - 1) order by a.ord), '[]')
      into v_items from jsonb_array_elements(p_data) with ordinality a(v, ord);
    select array_agg((v ->> 'id')::uuid) into v_ids from jsonb_array_elements(v_items) v;

    if (select count(distinct v ->> 'id') from jsonb_array_elements(v_items) v) <> jsonb_array_length(v_items) then
      raise exception 'The same item appears twice in the list' using errcode = '23505';
    end if;
    delete from galleries where id <> all (coalesce(v_ids, '{}')); -- their photos go with them
    insert into galleries as t (id, slug, title, year, cover_url, video_url, placeholder_count, sort_order)
    select (v ->> 'id')::uuid, v ->> 'slug', v ->> 'title', (v ->> 'year')::int, nullif(v ->> 'cover', ''),
           nullif(v ->> 'videoUrl', ''), (v ->> 'photoCount')::int, (v ->> '_pos')::int
    from jsonb_array_elements(v_items) v
    on conflict (id) do update set
      slug = excluded.slug, title = excluded.title, year = excluded.year, cover_url = excluded.cover_url,
      video_url = excluded.video_url, placeholder_count = excluded.placeholder_count, sort_order = excluded.sort_order
    where (t.slug, t.title, t.year, t.cover_url, t.video_url, t.placeholder_count, t.sort_order)
      is distinct from (excluded.slug, excluded.title, excluded.year, excluded.cover_url, excluded.video_url,
           excluded.placeholder_count, excluded.sort_order);

    -- An album's photos are an ordered list: rewritten only when that album's list changed.
    for g in select (v ->> 'id')::uuid as id, coalesce(v -> 'photos', '[]') as photos from jsonb_array_elements(v_items) v loop
      if coalesce((select jsonb_agg(gp.image_url order by gp.sort_order) from gallery_photos gp where gp.gallery_id = g.id), '[]')
         is distinct from g.photos then
        delete from gallery_photos where gallery_id = g.id;
        insert into gallery_photos (gallery_id, image_url, sort_order)
        select g.id, x.p #>> '{}', (x.ord - 1)::int from jsonb_array_elements(g.photos) with ordinality x(p, ord);
      end if;
    end loop;

  when 'pricing' then
    if not exists (select 1 from site_settings where id = 1) then
      raise exception 'Save Home and site settings once before saving prices' using errcode = '23503';
    end if;

    select coalesce(jsonb_agg(a.v || jsonb_build_object('_kind', l.kind, '_pos', a.ord - 1, '_uuid', coalesce(
             (select x.id from price_tiers x where x.code = a.v ->> 'id'), gen_random_uuid())) order by l.kind_order, a.ord), '[]')
      into v_items
      from (values ('membership', 1, p_data -> 'memberships'), ('sponsorship', 2, p_data -> 'sponsorships')) as l(kind, kind_order, list),
           jsonb_array_elements(coalesce(l.list, '[]')) with ordinality a(v, ord);
    select array_agg((v ->> '_uuid')::uuid) into v_ids from jsonb_array_elements(v_items) v;

    select p.name into v_bad from price_tiers p
      where p.id <> all (coalesce(v_ids, '{}')) and exists (select 1 from sponsors sp where sp.tier_id = p.id) limit 1;
    if found then
      raise exception 'The "%" tier still has sponsors. Move them to another tier under Sponsors first.', v_bad using errcode = '23503';
    end if;

    select v ->> 'id' into v_bad from jsonb_array_elements(v_items) v group by v ->> 'id' having count(*) > 1 limit 1;
    if found then raise exception 'Two price tiers use the ID "%". Each needs its own.', v_bad using errcode = '23505'; end if;
    delete from price_tiers where id <> all (coalesce(v_ids, '{}'));
    insert into price_tiers as t (id, code, kind, name, price_cad, period, covers, benefits, payment_url, featured, sort_order)
    select (v ->> '_uuid')::uuid, v ->> 'id', v ->> '_kind', v ->> 'name', (v ->> 'priceCad')::int, v ->> 'period',
           nullif(v ->> 'covers', ''), array(select jsonb_array_elements_text(coalesce(v -> 'benefits', '[]'))),
           v ->> 'paymentUrl', coalesce((v ->> 'featured')::boolean, false), (v ->> '_pos')::int
    from jsonb_array_elements(v_items) v
    on conflict (id) do update set
      code = excluded.code, kind = excluded.kind, name = excluded.name, price_cad = excluded.price_cad,
      period = excluded.period, covers = excluded.covers, benefits = excluded.benefits,
      payment_url = excluded.payment_url, featured = excluded.featured, sort_order = excluded.sort_order
    where (t.code, t.kind, t.name, t.price_cad, t.period, t.covers, t.benefits, t.payment_url, t.featured, t.sort_order)
      is distinct from (excluded.code, excluded.kind, excluded.name, excluded.price_cad, excluded.period,
           excluded.covers, excluded.benefits, excluded.payment_url, excluded.featured, excluded.sort_order);

    update site_settings t set
      donation_suggested_cad = n.suggested, donation_payment_url = n.payment_url,
      debit_only_note = n.debit_only, benefits_pending_note = n.pending_note
    from (select
            array(select x::int from jsonb_array_elements_text(coalesce(p_data #> '{donation,suggested}', '[]')) x) as suggested,
            nullif(p_data #>> '{donation,paymentUrl}', '') as payment_url,
            coalesce((p_data ->> 'debitOnlyNote')::boolean, false) as debit_only,
            coalesce(p_data ->> 'benefitsPendingNote', '') as pending_note) n
    where t.id = 1
      and (t.donation_suggested_cad, t.donation_payment_url, t.debit_only_note, t.benefits_pending_note)
          is distinct from (n.suggested, n.payment_url, n.debit_only, n.pending_note);

  when 'site' then
    -- The President is a committee member; their name and term come from the committee row.
    select m.id into v_president from committee_members m
      where lower(trim(m.name)) = lower(trim(p_data #>> '{president,name}'))
      order by (m.role ilike '%president%') desc, m.term desc limit 1;
    if v_president is null then
      raise exception 'The President''s name "%" must match someone in the Committee list. Add them there first.',
        coalesce(p_data #>> '{president,name}', '') using errcode = '23503';
    end if;

    insert into site_settings as t (id, name, tagline, founded_year, email, phone, mailing_address, facebook_url,
                                    instagram_url, site_url, president_member_id, president_photo_url,
                                    president_opening, president_summary, president_message)
    select 1, p_data ->> 'name', p_data ->> 'tagline', (p_data ->> 'founded')::int, p_data ->> 'email',
           nullif(p_data ->> 'phone', ''), p_data ->> 'mailingAddress', p_data #>> '{social,facebook}',
           p_data #>> '{social,instagram}', p_data ->> 'siteUrl', v_president,
           -- Kept only when it differs from the committee portrait.
           nullif(nullif(p_data #>> '{president,photo}', ''), m.photo_url),
           p_data #>> '{president,opening}', p_data #>> '{president,summary}', nullif(p_data #>> '{president,message}', '')
    from committee_members m where m.id = v_president
    on conflict (id) do update set
      name = excluded.name, tagline = excluded.tagline, founded_year = excluded.founded_year, email = excluded.email,
      phone = excluded.phone, mailing_address = excluded.mailing_address, facebook_url = excluded.facebook_url,
      instagram_url = excluded.instagram_url, site_url = excluded.site_url,
      president_member_id = excluded.president_member_id, president_photo_url = excluded.president_photo_url,
      president_opening = excluded.president_opening, president_summary = excluded.president_summary,
      president_message = excluded.president_message
    where (t.name, t.tagline, t.founded_year, t.email, t.phone, t.mailing_address, t.facebook_url, t.instagram_url,
           t.site_url, t.president_member_id, t.president_photo_url, t.president_opening, t.president_summary, t.president_message)
      is distinct from (excluded.name, excluded.tagline, excluded.founded_year, excluded.email, excluded.phone,
           excluded.mailing_address, excluded.facebook_url, excluded.instagram_url, excluded.site_url,
           excluded.president_member_id, excluded.president_photo_url, excluded.president_opening,
           excluded.president_summary, excluded.president_message);

    -- The slideshow is an ordered list: rewritten only when it changed.
    if coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('year', h.year, 'title', h.title, 'image', h.image_url)) order by h.sort_order)
                 from hero_slides h), '[]')
       is distinct from
       coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('year', (a.v ->> 'year')::int, 'title', a.v ->> 'title',
                                  'image', nullif(a.v ->> 'image', ''))) order by a.ord)
                 from jsonb_array_elements(coalesce(p_data -> 'heroSlides', '[]')) with ordinality a(v, ord)), '[]') then
      delete from hero_slides where true;
      insert into hero_slides (year, title, image_url, sort_order)
      select (a.v ->> 'year')::int, a.v ->> 'title', nullif(a.v ->> 'image', ''), (a.ord - 1)::int
      from jsonb_array_elements(coalesce(p_data -> 'heroSlides', '[]')) with ordinality a(v, ord);
    end if;

  when 'legal' then
    foreach v_slug in array array['disclaimer', 'privacy'] loop
      v_page := p_data -> v_slug;
      if v_page is null then
        raise exception 'The legal section is missing the % page', v_slug using errcode = '22023';
      end if;

      insert into legal_pages as t (slug, title, intro) values (v_slug, v_page ->> 'title', v_page ->> 'intro')
      on conflict (slug) do update set title = excluded.title, intro = excluded.intro
      where (t.title, t.intro) is distinct from (excluded.title, excluded.intro);
      select id into v_page_id from legal_pages where slug = v_slug;

      -- Sections are an ordered list of [heading, [paragraphs]]: rewritten only when the page's list changed.
      if coalesce((select jsonb_agg(jsonb_build_array(ls.heading, to_jsonb(ls.paragraphs)) order by ls.sort_order)
                   from legal_sections ls where ls.page_id = v_page_id), '[]')
         is distinct from
         coalesce((select jsonb_agg(jsonb_build_array(a.v ->> 0, coalesce(a.v -> 1, '[]')) order by a.ord)
                   from jsonb_array_elements(coalesce(v_page -> 'sections', '[]')) with ordinality a(v, ord)), '[]') then
        delete from legal_sections where page_id = v_page_id;
        insert into legal_sections (page_id, heading, paragraphs, sort_order)
        select v_page_id, a.v ->> 0, array(select jsonb_array_elements_text(coalesce(a.v -> 1, '[]'))), (a.ord - 1)::int
        from jsonb_array_elements(coalesce(v_page -> 'sections', '[]')) with ordinality a(v, ord);
      end if;
    end loop;
  end case;

  return public.get_site_content() -> p_key;
end $$;

-- When each section was last saved and by whom, for the admin portal. Reads the change log,
-- so it returns {} for anyone who is not an admin.
create or replace function public.get_section_meta() returns jsonb
language sql stable security invoker set search_path = public as $$
  select coalesce(jsonb_object_agg(x.section, jsonb_build_object('updatedAt', x.changed_at, 'updatedBy', x.changed_by)), '{}')
  from (
    select distinct on (section) section, changed_at, changed_by
    from audit_log where section is not null
    order by section, changed_at desc
  ) x
$$;

revoke all on function public.get_site_content() from public;
revoke all on function public.save_section(text, jsonb) from public;
revoke all on function public.get_section_meta() from public;
grant execute on function public.get_site_content() to anon, authenticated;
grant execute on function public.save_section(text, jsonb) to authenticated;
grant execute on function public.get_section_meta() to authenticated;
