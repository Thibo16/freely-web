-- =============================================================================
-- FREELY web poll voting (anonymous, share-link based)
-- =============================================================================
-- Purpose: let UNAUTHENTICATED web visitors (the `anon` role) who hold a valid
-- share-link (1) read a group date poll and its proposed date ranges, and
-- (2) cast a yes / no / if-need-be vote on each range -- WITHOUT opening the
-- underlying poll tables to anon.
--
-- Why a separate `web_poll_votes` table (not the app's `poll_votes`):
--   * `poll_votes` is the AUTHENTICATED in-app table: it has a NOT NULL
--     `user_id` (= auth.uid()) and stores only a "this user picked this option"
--     presence row -- it has NO vote-VALUE column. Anonymous web voters have no
--     auth.uid() and need to record yes/no/if-need-be, so it cannot hold them.
--   * Mirroring the cold-start RSVP design (migration 0001's `web_rsvps`), we
--     keep web votes in their own table, fully isolated from in-app voting.
--
-- Why RPCs (SECURITY DEFINER) instead of table grants: same reasoning as the
-- RSVP flow -- the `polls` / `poll_options` RLS policies are authenticated +
-- group-member only, so anon cannot read them directly, and we must not add a
-- blanket anon policy. A SECURITY DEFINER function runs as its owner (bypassing
-- RLS) but exposes only the exact, validated surface hand-written below, gated
-- on possession of a real `share_invites` id.
--
-- The public URL is /invite/<invite_id> where <invite_id> is a `share_invites`
-- id. A poll share carries `share_invites.poll_id` (and no `event_id`).
--
-- Run in the Supabase SQL editor or via `supabase db push`. Re-runnable: uses
-- IF NOT EXISTS / CREATE OR REPLACE throughout.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Storage for anonymous web poll votes
-- -----------------------------------------------------------------------------
-- One row per (invite, poll option, guest) availability answer. `vote` mirrors
-- the UI choices: yes = available, no = unavailable, if_need_be = could make it
-- work. Kept entirely separate from the authenticated `poll_votes` table.
create table if not exists public.web_poll_votes (
  id             uuid primary key default gen_random_uuid(),
  invite_id      uuid not null references public.share_invites (id) on delete cascade,
  poll_id        uuid not null references public.polls (id) on delete cascade,
  poll_option_id uuid not null references public.poll_options (id) on delete cascade,
  guest_name     text not null,
  vote           text not null check (vote in ('yes', 'no', 'if_need_be')),
  created_at     timestamptz not null default now(),
  -- Lightweight abuse signal; populated by the RPC from the client if set.
  user_agent     text
);

comment on table public.web_poll_votes is
  'Anonymous date-poll votes submitted from the public web invite page.';

create index if not exists web_poll_votes_invite_id_idx
  on public.web_poll_votes (invite_id);
create index if not exists web_poll_votes_poll_option_id_idx
  on public.web_poll_votes (poll_option_id);

-- Enable RLS and add NO permissive policies. With RLS on and no policy, the
-- anon/authenticated roles cannot touch this table directly -- all access goes
-- through the SECURITY DEFINER functions below, which run as the table owner.
alter table public.web_poll_votes enable row level security;

-- -----------------------------------------------------------------------------
-- 2. Read RPC: fetch the poll + its date options for the public page
-- -----------------------------------------------------------------------------
-- Returns one row (or zero if the invite id is unknown OR is not a poll share).
-- Host is resolved from share_invites.creator_id (first name only -- never email
-- or user id). `polls` has no display/title columns in the current schema, so
-- only the host name carries the context copy; the page composes the heading.
--
-- `options` is a JSON array of { id, start_date, end_date } for the poll's
-- proposed date ranges, ordered by start_date so the UI renders them in time
-- order. Defaults to an empty array when the poll has no options yet.
--
-- The poll is reached via share_invites.poll_id (NOT a direct polls read), so
-- possession of a valid share-link is the access boundary -- consistent with
-- how get_web_invite gates event access on the share row.
create or replace function public.get_web_poll(p_invite_id uuid)
returns table (
  invite_id  uuid,
  poll_id    uuid,
  host_name  text,
  created_at timestamptz,
  options    json
)
language sql
security definer
set search_path = public
stable
as $$
  select
    si.id         as invite_id,
    p.id          as poll_id,
    u.first_name  as host_name,
    p.created_at  as created_at,
    coalesce(
      (
        select json_agg(
                 json_build_object(
                   'id', o.id,
                   'start_date', o.start_date,
                   'end_date', o.end_date
                 )
                 order by o.start_date, o.end_date
               )
        from public.poll_options o
        where o.poll_id = p.id
      ),
      '[]'::json
    ) as options
  from public.share_invites si
  join public.polls p on p.id = si.poll_id
  left join public.users u on u.id = si.creator_id
  where si.id = p_invite_id;
$$;

-- -----------------------------------------------------------------------------
-- 3. Write RPC: securely record an anonymous set of poll votes
-- -----------------------------------------------------------------------------
-- Accepts the whole ballot at once: a JSON array of
-- [{ "poll_option_id": uuid, "vote": "yes"|"no"|"if_need_be" }, ...]. Submitting
-- the full set in one call keeps a guest's answers atomic and lets us replace
-- any prior submission for that (invite, guest) -- the web equivalent of
-- changing your mind before the form is gone.
--
-- Validates: the share invite exists AND is a poll share; the guest name is on
-- the host's pre-built guest list (case-insensitive); every poll_option_id
-- belongs to THIS poll; and every vote value is allowed. Raises on bad input so
-- the client can surface a clear error.
create or replace function public.submit_web_poll_vote(
  p_invite_id  uuid,
  p_guest_name text,
  p_votes      json,
  p_user_agent text default null
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_poll_id uuid;
  v_name    text;
  v_count   integer;
begin
  -- Trim and require the name.
  v_name := nullif(btrim(p_guest_name), '');
  if v_name is null then
    raise exception 'Name is required' using errcode = '22023';
  end if;

  -- The share invite must exist AND be a poll share; capture its poll.
  select si.poll_id
    into v_poll_id
  from public.share_invites si
  where si.id = p_invite_id;

  if v_poll_id is null then
    raise exception 'Poll invite not found' using errcode = 'no_data_found';
  end if;

  -- Security check: the responder must be on the host's pre-built guest list for
  -- this share invite (case-insensitive match on display_name). This is the real
  -- enforcement boundary -- the dropdown on the web is only a convenience.
  if not exists (
    select 1
    from public.invite_guests g
    where g.invite_id = p_invite_id
      and lower(btrim(g.display_name)) = lower(v_name)
  ) then
    raise exception 'Guest "%" is not on the invite list', v_name
      using errcode = '42501';
  end if;

  -- Stage the incoming ballot so we can validate it as a set.
  create temporary table _ballot on commit drop as
  select
    (e->>'poll_option_id')::uuid as poll_option_id,
    (e->>'vote')                 as vote
  from json_array_elements(coalesce(p_votes, '[]'::json)) as e;

  if (select count(*) from _ballot) = 0 then
    raise exception 'No votes submitted' using errcode = '22023';
  end if;

  -- Every vote value must be allowed (defense in depth alongside the CHECK).
  if exists (
    select 1 from _ballot where vote is null or vote not in ('yes', 'no', 'if_need_be')
  ) then
    raise exception 'Invalid vote value' using errcode = '22023';
  end if;

  -- Every option must belong to THIS poll -- a guest can't vote on options from
  -- a poll they weren't invited to.
  if exists (
    select 1
    from _ballot b
    left join public.poll_options o
      on o.id = b.poll_option_id and o.poll_id = v_poll_id
    where o.id is null
  ) then
    raise exception 'Vote references an option outside this poll'
      using errcode = '22023';
  end if;

  -- Idempotent resubmission: clear this guest's prior answers for this invite,
  -- then insert the fresh ballot. (Guest identity here is the curated name; a
  -- case-insensitive match keeps "Alex" and "alex" as the same person.)
  delete from public.web_poll_votes
  where invite_id = p_invite_id
    and lower(btrim(guest_name)) = lower(v_name);

  insert into public.web_poll_votes
    (invite_id, poll_id, poll_option_id, guest_name, vote, user_agent)
  select
    p_invite_id, v_poll_id, b.poll_option_id, left(v_name, 80), b.vote,
    left(p_user_agent, 400)
  from _ballot b;

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- -----------------------------------------------------------------------------
-- 4. Grants
-- -----------------------------------------------------------------------------
-- Expose ONLY these two functions to the anon (and authenticated) roles.
-- EXECUTE is all anon needs; it never touches the tables directly. Revoke from
-- PUBLIC first so the surface is explicit.
revoke all on function public.get_web_poll(uuid) from public;
revoke all on function public.submit_web_poll_vote(uuid, text, json, text) from public;

grant execute on function public.get_web_poll(uuid) to anon, authenticated;
grant execute on function public.submit_web_poll_vote(uuid, text, json, text) to anon, authenticated;
