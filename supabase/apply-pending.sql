-- ---------------------------------------------------------------------------
-- Everything the live database is still missing, in one paste.
--
-- This is a convenience copy of migrations 0013 to 0017, concatenated in
-- order. Nothing new lives here: the migrations themselves are the source of
-- truth, and this file can be deleted once it has been run.
--
-- Safe to run twice. Every statement is guarded (create ... if not exists,
-- drop policy if exists, create or replace), checked by applying the whole
-- file twice in a row to a clean PostgreSQL 16 with no errors either time.
--
-- Paste the lot into the Supabase SQL editor and press Run.
-- ---------------------------------------------------------------------------


-- ======================================================================
-- 0013_intake_signups.sql
-- ======================================================================

-- Intake sign-ups from /intake: a client books an interview directly, with
-- no account and no payment.
--
-- Writes go through submit_intake() rather than a plain insert, for the same
-- reason book_consult() exists: the person filling this in is not signed in,
-- so a direct insert can't satisfy row-level security, and an insert policy
-- permissive enough to allow it would let anyone write arbitrary rows. The
-- function validates and runs trusted; the table itself stays closed.

create table if not exists intake_signups (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  interview_date date not null,
  email text not null,
  phone text not null,
  -- [{ name, contact }, ...]. A free-form list whose length varies per
  -- submission, so a column per contact would be the wrong shape.
  family_contacts jsonb not null default '[]'::jsonb,
  notified_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists intake_signups_created_at_idx
  on intake_signups (created_at desc);

alter table intake_signups enable row level security;

-- No insert/update/delete policy on purpose: every write goes through
-- submit_intake() or the service role. Admins can read what came in.
drop policy if exists "admins read intake signups" on intake_signups;
create policy "admins read intake signups" on intake_signups
  for select using (is_admin());

drop function if exists submit_intake(text, date, text, text, jsonb);

create function submit_intake(
  p_full_name text,
  p_interview_date date,
  p_email text,
  p_phone text,
  p_family_contacts jsonb
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_contacts jsonb;
begin
  -- Validate here rather than trusting the browser: this function is
  -- reachable by anyone with the page's URL and the anon key.
  if coalesce(btrim(p_full_name), '') = '' then
    raise exception 'Please enter your full name.';
  end if;
  if p_interview_date is null then
    raise exception 'Please choose a date for the interview.';
  end if;
  if coalesce(btrim(p_email), '') !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'Please enter a valid email address.';
  end if;
  if coalesce(btrim(p_phone), '') = '' then
    raise exception 'Please enter a phone number.';
  end if;

  -- Keep only well-formed entries, and cap the list so a scripted submission
  -- can't push an unbounded blob into the row.
  v_contacts := coalesce(p_family_contacts, '[]'::jsonb);
  if jsonb_typeof(v_contacts) <> 'array' then
    v_contacts := '[]'::jsonb;
  end if;

  select coalesce(jsonb_agg(entry), '[]'::jsonb)
  into v_contacts
  from (
    select jsonb_build_object(
             'name', left(btrim(c->>'name'), 200),
             'contact', left(btrim(c->>'contact'), 200)
           ) as entry
    from jsonb_array_elements(v_contacts) as c
    where coalesce(btrim(c->>'name'), '') <> ''
       or coalesce(btrim(c->>'contact'), '') <> ''
    limit 20
  ) kept;

  insert into intake_signups (full_name, interview_date, email, phone, family_contacts)
  values (
    left(btrim(p_full_name), 200),
    p_interview_date,
    left(btrim(p_email), 320),
    left(btrim(p_phone), 50),
    v_contacts
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function submit_intake(text, date, text, text, jsonb) from public;
grant execute on function submit_intake(text, date, text, text, jsonb) to anon, authenticated;

-- ======================================================================
-- 0014_newsletter_subscribers.sql
-- ======================================================================

-- Newsletter subscribers, collected from the bar in the site footer.
--
-- Writes go through subscribe_newsletter() for the same reason as
-- submit_intake() and book_consult(): nobody is signed in when they sign up,
-- so a direct insert can't pass row-level security, and an insert policy open
-- enough to allow one would let anyone write arbitrary rows.

create table if not exists newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  -- Stored lowercase so "Vic@Example.com" and "vic@example.com" can't both
  -- end up on the list and get the same mail twice.
  email text not null unique,
  phone text,
  -- Which page they signed up from, so it's possible to tell later which
  -- parts of the site actually bring people in.
  source text,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists newsletter_subscribers_created_at_idx
  on newsletter_subscribers (created_at desc);

alter table newsletter_subscribers enable row level security;

drop policy if exists "admins read newsletter subscribers" on newsletter_subscribers;
create policy "admins read newsletter subscribers" on newsletter_subscribers
  for select using (is_admin());

drop policy if exists "admins update newsletter subscribers" on newsletter_subscribers;
create policy "admins update newsletter subscribers" on newsletter_subscribers
  for update using (is_admin()) with check (is_admin());

drop function if exists subscribe_newsletter(text, text, text);

create function subscribe_newsletter(
  p_email text,
  p_phone text default null,
  p_source text default null
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
begin
  v_email := lower(btrim(coalesce(p_email, '')));

  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'Please enter a valid email address.';
  end if;

  -- Signing up twice is a normal thing for a person to do, and the second
  -- time shouldn't look like an error. Re-subscribing also clears an earlier
  -- unsubscribe, which is what someone re-entering their address means by it.
  insert into newsletter_subscribers (email, phone, source)
  values (left(v_email, 320), left(btrim(p_phone), 50), left(btrim(p_source), 100))
  on conflict (email) do update
    set phone = coalesce(nullif(excluded.phone, ''), newsletter_subscribers.phone),
        unsubscribed_at = null;
end;
$$;

revoke all on function subscribe_newsletter(text, text, text) from public;
grant execute on function subscribe_newsletter(text, text, text) to anon, authenticated;

-- ======================================================================
-- 0015_picture_this_leads.sql
-- ======================================================================

-- Interest sign-ups from the hidden /picture-this holiday landing page.
--
-- As with book_consult(), submit_intake() and subscribe_newsletter(): writes
-- go through a SECURITY DEFINER function rather than a table policy. Nobody
-- is signed in on that page, so a plain insert can't satisfy row-level
-- security, and the function validates before writing. The table itself has
-- no insert policy at all, so anonymous callers can add a lead and can never
-- read one back.

do $$
begin
  if not exists (select 1 from pg_type where typname = 'picture_this_best_time') then
    create type picture_this_best_time as enum ('morning', 'midday', 'evening');
  end if;
  if not exists (select 1 from pg_type where typname = 'picture_this_interviewee') then
    create type picture_this_interviewee as enum ('self', 'family_member');
  end if;
end
$$;

create table if not exists picture_this_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  phone text not null,
  email text not null,
  best_time picture_this_best_time not null,
  interviewee picture_this_interviewee not null,
  -- From the ?src= parameter, so each email or post can carry its own tag and
  -- you can see which one actually sent people.
  source text,
  notified_at timestamptz
);

create index if not exists picture_this_leads_created_at_idx
  on picture_this_leads (created_at desc);

alter table picture_this_leads enable row level security;

drop policy if exists "admins read picture this leads" on picture_this_leads;
create policy "admins read picture this leads" on picture_this_leads
  for select using (is_admin());

drop function if exists submit_picture_this_lead(text, text, text, picture_this_best_time, picture_this_interviewee, text);

create function submit_picture_this_lead(
  p_full_name text,
  p_phone text,
  p_email text,
  p_best_time picture_this_best_time,
  p_interviewee picture_this_interviewee,
  p_source text default null
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_digits text;
begin
  if coalesce(btrim(p_full_name), '') = '' then
    raise exception 'Please enter your full name.';
  end if;

  if coalesce(btrim(p_email), '') !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'Please enter a valid email address.';
  end if;

  -- Count digits rather than match a format: people write numbers as
  -- (804) 432-4773, 804.432.4773 or 8044324773, and all of them are fine.
  -- 10 digits, or 11 starting with a US country code.
  v_digits := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  if length(v_digits) not in (10, 11) or (length(v_digits) = 11 and left(v_digits, 1) <> '1') then
    raise exception 'Please enter a valid US phone number.';
  end if;

  insert into picture_this_leads (full_name, phone, email, best_time, interviewee, source)
  values (
    left(btrim(p_full_name), 200),
    left(btrim(p_phone), 50),
    left(btrim(p_email), 320),
    p_best_time,
    p_interviewee,
    left(btrim(p_source), 100)
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function submit_picture_this_lead(text, text, text, picture_this_best_time, picture_this_interviewee, text) from public;
grant execute on function submit_picture_this_lead(text, text, text, picture_this_best_time, picture_this_interviewee, text) to anon, authenticated;

-- ======================================================================
-- 0016_community_event_leads.sql
-- ======================================================================

-- Sign-ups from the Giving Back page: communities asking us to bring a
-- pop-up to them.
--
-- Same shape as submit_picture_this_lead(): a SECURITY DEFINER function
-- rather than an insert policy, so an anonymous visitor can add a row and
-- can never read one, and the input is validated server side.

create table if not exists community_event_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  community text not null,
  phone text not null,
  email text not null,
  notes text,
  source text,
  notified_at timestamptz
);

create index if not exists community_event_leads_created_at_idx
  on community_event_leads (created_at desc);

alter table community_event_leads enable row level security;

drop policy if exists "admins read community event leads" on community_event_leads;
create policy "admins read community event leads" on community_event_leads
  for select using (is_admin());

drop function if exists submit_community_event_lead(text, text, text, text, text, text);

create function submit_community_event_lead(
  p_full_name text,
  p_community text,
  p_phone text,
  p_email text,
  p_notes text default null,
  p_source text default null
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_digits text;
begin
  if coalesce(btrim(p_full_name), '') = '' then
    raise exception 'Please enter your name.';
  end if;
  if coalesce(btrim(p_community), '') = '' then
    raise exception 'Please tell us which community you are with.';
  end if;
  if coalesce(btrim(p_email), '') !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'Please enter a valid email address.';
  end if;

  -- Digit count, not format: people write numbers every which way and
  -- rejecting a real one over punctuation loses the lead.
  v_digits := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  if length(v_digits) not in (10, 11) or (length(v_digits) = 11 and left(v_digits, 1) <> '1') then
    raise exception 'Please enter a valid US phone number.';
  end if;

  insert into community_event_leads (full_name, community, phone, email, notes, source)
  values (
    left(btrim(p_full_name), 200),
    left(btrim(p_community), 200),
    left(btrim(p_phone), 50),
    left(btrim(p_email), 320),
    left(btrim(p_notes), 2000),
    left(btrim(p_source), 100)
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function submit_community_event_lead(text, text, text, text, text, text) from public;
grant execute on function submit_community_event_lead(text, text, text, text, text, text) to anon, authenticated;

-- ======================================================================
-- 0017_consult_requests.sql
-- ======================================================================

-- Consult requests: someone tells us when they are free and we call them.
--
-- This replaces the slot picker on the public pages. Booking against fixed
-- slots meant someone had to keep a calendar of open times stocked in the
-- database, and an empty calendar turned the busiest page on the site into
-- "No open times right now". A request has no such failure mode, and the
-- first contact is a person rather than a form.
--
-- The bookings and consult_slots tables are untouched. A request becomes a
-- booking by hand once a time is agreed, so the portal, the reschedule flow
-- and the admin dashboard all carry on working as they are.
--
-- Same shape as submit_community_event_lead(): a SECURITY DEFINER function
-- rather than an insert policy, so an anonymous visitor can add a row and
-- can never read one, and the input is validated server side.

create table if not exists consult_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  service_type text not null default 'documentary',
  consult_type text not null default 'video',
  full_name text not null,
  email text not null,
  phone text,
  location text,
  -- When they are generally free, e.g. {weekday_morning, weekend}. A set
  -- rather than one choice, because most people have more than one.
  availability text[] not null default '{}',
  -- Anything more exact than the windows above: "after the 14th", "not
  -- Tuesdays", a time zone.
  availability_notes text,
  notes text,
  status text not null default 'new',
  source text,
  notified_at timestamptz
);

create index if not exists consult_requests_created_at_idx
  on consult_requests (created_at desc);

create index if not exists consult_requests_status_idx
  on consult_requests (status);

alter table consult_requests enable row level security;

drop policy if exists "admins read consult requests" on consult_requests;
create policy "admins read consult requests" on consult_requests
  for select using (is_admin());

drop policy if exists "admins update consult requests" on consult_requests;
create policy "admins update consult requests" on consult_requests
  for update using (is_admin()) with check (is_admin());

drop function if exists submit_consult_request(
  text, text, text, text, text, text, text[], text, text, text
);

create function submit_consult_request(
  p_full_name text,
  p_email text,
  p_service_type text default 'documentary',
  p_consult_type text default 'video',
  p_phone text default null,
  p_location text default null,
  p_availability text[] default '{}',
  p_availability_notes text default null,
  p_notes text default null,
  p_source text default null
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_digits text;
  v_availability text[];
begin
  if coalesce(btrim(p_full_name), '') = '' then
    raise exception 'Please enter your name.';
  end if;
  if coalesce(btrim(p_email), '') !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'Please enter a valid email address.';
  end if;

  -- A phone number is optional here, unlike the pop-up form: someone who
  -- picks a video consult may not want to give one. Checked only if given,
  -- and by digit count rather than format, because people write numbers
  -- every which way and rejecting a real one over punctuation loses the lead.
  if coalesce(btrim(p_phone), '') <> '' then
    v_digits := regexp_replace(p_phone, '[^0-9]', '', 'g');
    if length(v_digits) not in (10, 11)
       or (length(v_digits) = 11 and left(v_digits, 1) <> '1') then
      raise exception 'Please enter a valid US phone number, or leave it blank.';
    end if;
  end if;

  if coalesce(btrim(p_consult_type), '') not in ('video', 'phone') then
    raise exception 'Please choose a phone or video consult.';
  end if;

  -- Only the windows the form offers, so a crafted request cannot stuff the
  -- column with arbitrary text, and at most one of each.
  select coalesce(array_agg(distinct w), '{}')
    into v_availability
    from unnest(coalesce(p_availability, '{}')) as w
   where w in (
     'weekday_morning', 'weekday_afternoon', 'weekday_evening',
     'weekend_morning', 'weekend_afternoon', 'weekend_evening'
   );

  insert into consult_requests (
    service_type, consult_type, full_name, email, phone, location,
    availability, availability_notes, notes, source
  )
  values (
    coalesce(nullif(btrim(p_service_type), ''), 'documentary'),
    btrim(p_consult_type),
    left(btrim(p_full_name), 200),
    left(btrim(p_email), 320),
    left(nullif(btrim(p_phone), ''), 50),
    left(nullif(btrim(p_location), ''), 200),
    v_availability,
    left(nullif(btrim(p_availability_notes), ''), 1000),
    left(nullif(btrim(p_notes), ''), 2000),
    left(nullif(btrim(p_source), ''), 100)
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function submit_consult_request(
  text, text, text, text, text, text, text[], text, text, text
) from public;
grant execute on function submit_consult_request(
  text, text, text, text, text, text, text[], text, text, text
) to anon, authenticated;
