-- =============================================================================
-- FREELY web invite — pre-filled guest list + RSVP clarification note
-- =============================================================================
-- Adds:
--   1. `invite_guests` — the host pre-builds this list in the mobile app when
--      generating a link. The web page shows these names in a dropdown instead
--      of a free-text field, so we can validate who is responding.
--   2. `web_rsvps.note` — optional clarification a guest types when they pick
--      "Partial" availability (e.g. "free after 6pm").
--
-- Then updates the two RPCs to read/write this data, still entirely through
-- SECURITY DEFINER functions so the underlying tables stay closed to `anon`.
--
-- Run in the Supabase SQL editor or via `supabase db push`. Re-runnable.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Guest list for an invite
-- -----------------------------------------------------------------------------
create table if not exists public.invite_guests (
  id           uuid primary key default gen_random_uuid(),
  invite_id    uuid not null references public.invites (id) on delete cascade,
  display_name text not null,
  -- Nullable: set when the guest is already a FREELY app user, so a future
  -- version can link the web RSVP back to their account.
  user_id      uuid references public.users (id) on delete set null,
  created_at   timestamptz not null default now()
);

comment on table public.invite_guests is
  'Host-curated list of expected guests for a web invite. Populated by the app.';

create index if not exists invite_guests_invite_id_idx
  on public.invite_guests (invite_id);

-- RLS enabled with NO permissive policies: anon/authenticated cannot read or
-- write directly. All access is via the SECURITY DEFINER RPCs below.
alter table public.invite_guests enable row level security;

-- -----------------------------------------------------------------------------
-- 2. Clarification note on the RSVP
-- -----------------------------------------------------------------------------
alter table public.web_rsvps
  add column if not exists note text;

comment on column public.web_rsvps.note is
  'Optional free-text clarification, mainly for "Partial" (orange) responses.';

-- -----------------------------------------------------------------------------
-- 3. Read RPC: now also returns the guest list as a JSON array
-- -----------------------------------------------------------------------------
-- Still one row per invite (so the client keeps using .maybeSingle()). The
-- guests are aggregated into a JSON array of { id, display_name } objects,
-- defaulting to an empty array when the host hasn't added anyone.
--
-- DROP first: adding the `guests` output column changes the function's return
-- type, which CREATE OR REPLACE cannot do on its own.
drop function if exists public.get_web_invite(uuid);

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
  is_free_day boolean,
  guests      json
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
    e.is_free_day as is_free_day,
    coalesce(
      (
        select json_agg(
                 json_build_object('id', g.id, 'display_name', g.display_name)
                 order by g.created_at, g.display_name
               )
        from public.invite_guests g
        where g.invite_id = i.id
      ),
      '[]'::json
    ) as guests
  from public.invites i
  left join public.events e on e.id = i.event_id
  left join public.users u on u.id = e.user_id
  where i.id = p_invite_id;
$$;

-- -----------------------------------------------------------------------------
-- 4. Write RPC: optional note + guest-list membership check
-- -----------------------------------------------------------------------------
-- Drop first because the signature changes (new p_note parameter, reordered to
-- keep optional args last). Then recreate and re-grant.
drop function if exists public.submit_web_rsvp(uuid, text, text, text);

create or replace function public.submit_web_rsvp(
  p_invite_id    uuid,
  p_guest_name   text,
  p_availability text,
  p_note         text default null,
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
  v_note     text;
  v_rsvp_id  uuid;
begin
  -- Trim and bound the name.
  v_name := nullif(btrim(p_guest_name), '');
  if v_name is null then
    raise exception 'Name is required' using errcode = '22023';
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
  left join public.events e on e.id = i.event_id
  where i.id = p_invite_id;

  if not found then
    raise exception 'Invite not found' using errcode = 'no_data_found';
  end if;

  -- Security check: the responder must be on the host's pre-built guest list
  -- for this invite (case-insensitive match on display_name). This is the real
  -- enforcement boundary — the dropdown on the web is only a convenience.
  if not exists (
    select 1
    from public.invite_guests g
    where g.invite_id = p_invite_id
      and lower(btrim(g.display_name)) = lower(v_name)
  ) then
    raise exception 'Guest "%" is not on the invite list', v_name
      using errcode = '42501';
  end if;

  -- Normalize the optional note (empty string -> null, bounded length).
  v_note := nullif(btrim(p_note), '');
  if v_note is not null then
    v_note := left(v_note, 500);
  end if;

  insert into public.web_rsvps
    (invite_id, event_id, guest_name, availability, note, user_agent)
  values
    (p_invite_id, v_event_id, left(v_name, 80), p_availability, v_note, left(p_user_agent, 400))
  returning id into v_rsvp_id;

  return v_rsvp_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- 5. Grants
-- -----------------------------------------------------------------------------
revoke all on function public.submit_web_rsvp(uuid, text, text, text, text) from public;
grant execute on function public.submit_web_rsvp(uuid, text, text, text, text) to anon, authenticated;
-- get_web_invite keeps its existing grants (signature change is additive within
-- the same name/arg list), but re-grant defensively in case of a fresh apply.
grant execute on function public.get_web_invite(uuid) to anon, authenticated;
