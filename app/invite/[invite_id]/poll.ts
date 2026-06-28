import { cache } from "react";
import { createClient } from "@/utils/supabase/server";

/**
 * Display details for the public *poll* invite page.
 *
 * Sourced from the `get_web_poll` SECURITY DEFINER RPC, which joins
 * share_invites -> polls (and -> users via creator_id) and aggregates the poll's
 * proposed date ranges from `poll_options`. The `polls` schema has no title, so
 * we render what a FREELY date poll actually is: a set of start/end date ranges
 * and the host's first name.
 *
 * NOTE: the public URL segment (`[invite_id]`) is a `share_invites` id. A poll
 * share carries `share_invites.poll_id` (and no event); event shares come back
 * via `getWebInvite` instead.
 */

/** A proposed date range a guest votes on. Dates are plain YYYY-MM-DD. */
export type PollOption = {
  id: string;
  start_date: string;
  end_date: string | null;
};

export type WebPoll = {
  invite_id: string;
  poll_id: string;
  /** Host's first name (from share_invites.creator_id); null if unresolved. */
  host_name: string | null;
  created_at: string | null;
  /** Proposed date ranges, ordered earliest-first by the RPC. May be empty. */
  options: PollOption[];
};

/**
 * Fetch poll details for the public page.
 *
 * Memoized with React's `cache` so repeated calls within a request share a
 * single RPC round-trip. Returns `null` when the invite id is unknown or does
 * not point at a poll, so callers can fall back gracefully.
 *
 * RLS: anonymous visitors cannot SELECT polls/poll_options directly (those
 * policies are authenticated + group-member only). This goes through the
 * `get_web_poll` RPC, which runs as definer and exposes only these display
 * fields, gated on possession of a valid share-link id.
 */
export const getWebPoll = cache(
  async (inviteId: string): Promise<WebPoll | null> => {
    const supabase = await createClient();

    const { data, error } = await supabase
      .rpc("get_web_poll", { p_invite_id: inviteId })
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    const row = data as WebPoll;
    // `options` comes back as JSON from the RPC; guard against null/non-array.
    return {
      ...row,
      options: Array.isArray(row.options) ? row.options : [],
    };
  }
);
