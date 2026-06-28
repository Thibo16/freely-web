import { cache } from "react";
import { createClient } from "@/utils/supabase/server";

/**
 * Display details for the public invite page.
 *
 * Sourced from the `get_web_invite` SECURITY DEFINER RPC, which joins
 * share_invites -> events (and -> users via creator_id). The real schema has no
 * event title/description/location/image, so we render what FREELY events
 * actually are: a date, an optional time window / free-day flag, and the host's
 * first name.
 *
 * NOTE: the public URL segment (`[invite_id]`) is a `share_invites` id — one row
 * per shared link — not an event id.
 */
/** A name the host pre-added to the invite's guest list. */
export type InviteGuest = {
  id: string;
  display_name: string;
};

export type WebInvite = {
  invite_id: string;
  // A share invite links to EITHER an event or a poll. event_id (and the event
  // fields below) is null for poll shares or when the event can't be resolved;
  // poll_id is null for event shares. invite_id, created_at, and host_name
  // (from share_invites.creator_id) come from the share_invites row itself.
  event_id: string | null;
  poll_id: string | null;
  created_at: string | null;
  host_name: string | null;
  event_date: string | null;
  end_date: string | null;
  start_time: string | null;
  end_time: string | null;
  is_all_day: boolean | null;
  is_free_day: boolean | null;
  // Host-curated guest list (may be empty). The web UI shows these in a
  // dropdown; the submit RPC also enforces membership against this list.
  guests: InviteGuest[];
};

/**
 * Fetch invite details for the public page.
 *
 * Memoized with React's `cache` so `generateMetadata` and the page component
 * share a single RPC call per request.
 *
 * Returns `null` when the invite id is unknown, so callers can render a
 * graceful "not found" state.
 *
 * RLS: anonymous visitors cannot SELECT share_invites/events/users directly (those
 * policies are authenticated-only). This goes through the `get_web_invite` RPC,
 * which runs as definer and exposes only these display fields.
 */
export const getWebInvite = cache(
  async (inviteId: string): Promise<WebInvite | null> => {
    const supabase = await createClient();

    const { data, error } = await supabase
      .rpc("get_web_invite", { p_invite_id: inviteId })
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    const row = data as WebInvite;
    // `guests` comes back as JSON from the RPC; guard against null/non-array.
    return { ...row, guests: Array.isArray(row.guests) ? row.guests : [] };
  }
);
