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
