-- =============================================================================
-- FREELY web invite + anonymous RSVP
-- =============================================================================
-- Purpose: let UNAUTHENTICATED web visitors (the `anon` role) (1) read the
-- minimal details of an invite to render the public page, and (2) submit a
-- "traffic light" RSVP -- WITHOUT opening the underlying tables to anon.
--
-- Why RPCs (SECURITY DEFINER) instead of table grants:
--   * The existing `events`, `invites`, and `users` RLS policies are all
--     `authenticated`-only, so the anon role cannot SELECT them directly.
--   * We must not add blanket anon SELECT/INSERT policies on those tables --
--     that would leak every user's calendar and let anyone write rows.
--   * A SECURITY DEFINER function runs as its owner (bypassing RLS) but only
--     exposes the exact, validated surface we hand-write below.
--
-- The public URL is /invite/<invite_id>. We anchor on the `invites` table (one
-- row per shared link) rather than `events`, because `events` is a personal
-- calendar/availability entry that may be referenced by many invites.
--
-- Run this in the Supabase SQL editor (or via `supabase db push`).
-- Re-runnable: uses IF NOT EXISTS / CREATE OR REPLACE throughout.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Storage for anonymous web RSVPs
-- -----------------------------------------------------------------------------
-- Kept entirely separate from the authenticated `group_event_rsvps` table.
-- `availability` mirrors the UI traffic light: green = free, orange = partial,
-- red = busy.
create table if not exists public.web_rsvps (
  id           uuid primary key default gen_random_uuid(),
  invite_id    uuid not null references public.invites (id) on delete cascade,
  event_id     uuid references public.events (id) on delete set null,
  guest_name   text not null,
  availability text not null check (availability in ('green', 'orange', 'red')),
  created_at   timestamptz not null default now(),
  -- Lightweight abuse signal; populated by the RPC from request headers if set.
  user_agent   text
);

comment on table public.web_rsvps is
  'Anonymous RSVPs submitted from the public web invite page (cold-start flow).';

create index if not exists web_rsvps_invite_id_idx
  on public.web_rsvps (invite_id);

-- Enable RLS and add NO permissive policies. With RLS on and no policy, the
-- anon/authenticated roles cannot touch this table directly -- all access goes
-- through the SECURITY DEFINER functions below, which run as the table owner.
alter table public.web_rsvps enable row level security;

-- -----------------------------------------------------------------------------
-- 2. Read RPC: fetch the minimal invite details for the public page
-- -----------------------------------------------------------------------------
-- Returns one row (or zero if the invite id is unknown). Only non-sensitive,
-- display-oriented fields are exposed. The host is identified by first name
-- only -- never email or user id.
--
-- NOTE on display text: the current schema has no event title/description/
-- location/image columns. We surface what FREELY events actually are -- a date
-- and (optional) time window / free-day flag -- plus the host's first name.
-- When the app later adds a title/note/cover column, extend the SELECT here and
-- the return type below; the page already renders these gracefully when null.
--
-- Joins are LEFT so the invite row survives even when its event_id is null
-- (or points at a since-deleted event), and when the host user can't be
-- resolved. All event/host columns return null in that case; the frontend
-- renders a graceful fallback. `invite_id` and `created_at` always come from
-- the invites row and are therefore never null for a real invite.
--
-- NOTE: the `invites` table has no `type`/`status` columns in the current
-- schema (only id, sender_id, receiver_id, created_at, event_id), so those are
-- not returned. Add them here if/when the table gains them.
create or replace function public.get_web_invite(p_invite_id uuid)
returns table (
  invite_id   uuid,
  event_id    uuid,
  created_at  timestamptz,
  host_name   text,
  event_date  date,
  end_date    date,
  start_time  time,
  end_time    time,
  is_all_day  boolean,
  is_free_day boolean
)
language sql
security definer
set search_path = public
stable
as $$
  select
    i.id          as invite_id,
    e.id          as event_id,
    i.created_at  as created_at,
    u.first_name  as host_name,
    e.date        as event_date,
    e.end_date    as end_date,
    e.start_time  as start_time,
    e.end_time    as end_time,
    e.is_all_day  as is_all_day,
    e.is_free_day as is_free_day
  from public.invites i
  left join public.events e on e.id = i.event_id
  left join public.users u on u.id = e.user_id
  where i.id = p_invite_id;
$$;

-- -----------------------------------------------------------------------------
-- 3. Write RPC: securely insert an anonymous RSVP
-- -----------------------------------------------------------------------------
-- Validates the invite exists, normalizes/limits the name, and enforces the
-- allowed availability values before inserting. Raises on bad input so the
-- client can surface a clear error.
create or replace function public.submit_web_rsvp(
  p_invite_id    uuid,
  p_guest_name   text,
  p_availability text,
  p_user_agent   text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event_id uuid;
  v_name     text;
  v_rsvp_id  uuid;
begin
  -- Trim and bound the name.
  v_name := nullif(btrim(p_guest_name), '');
  if v_name is null then
    raise exception 'Name is required' using errcode = '22023';
  end if;
  if length(v_name) > 80 then
    v_name := left(v_name, 80);
  end if;

  -- Validate the traffic-light value (defense in depth alongside the CHECK).
  if p_availability not in ('green', 'orange', 'red') then
    raise exception 'Invalid availability: %', p_availability
      using errcode = '22023';
  end if;

  -- The invite must exist; capture its event for denormalized storage.
  select e.id
    into v_event_id
  from public.invites i
  join public.events e on e.id = i.event_id
  where i.id = p_invite_id;

  if not found then
    raise exception 'Invite not found' using errcode = 'no_data_found';
  end if;

  insert into public.web_rsvps (invite_id, event_id, guest_name, availability, user_agent)
  values (p_invite_id, v_event_id, v_name, p_availability, left(p_user_agent, 400))
  returning id into v_rsvp_id;

  return v_rsvp_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- 4. Grants
-- -----------------------------------------------------------------------------
-- Expose ONLY these two functions to the anon (and authenticated) roles.
-- EXECUTE on the function is all anon needs; it never touches the tables
-- directly. Revoke from PUBLIC first so the surface is explicit.
revoke all on function public.get_web_invite(uuid) from public;
revoke all on function public.submit_web_rsvp(uuid, text, text, text) from public;

grant execute on function public.get_web_invite(uuid) to anon, authenticated;
grant execute on function public.submit_web_rsvp(uuid, text, text, text) to anon, authenticated;
