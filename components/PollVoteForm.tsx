"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type { InviteGuest } from "@/app/invite/[invite_id]/event";
import type { PollOption } from "@/app/invite/[invite_id]/poll";

/**
 * Per-option availability for a date poll.
 *   yes        = available for this range
 *   if_need_be = could make it work
 *   no         = not available
 * Matches the `web_poll_votes.vote` CHECK and the submit_web_poll_vote RPC.
 */
type Vote = "yes" | "if_need_be" | "no";

type VoteOption = {
  value: Vote;
  label: string;
  /**
   * Tailwind classes for the SELECTED state. Heavy on purpose (solid border +
   * same-color ring + tinted fill + bold text) so the choice reads as
   * unmistakably "on" on a bright phone screen. Bound only to React state,
   * never to :hover/:focus/:active — same approach as RsvpForm.
   */
  activeClasses: string;
  dotClass: string;
};

const VOTE_OPTIONS: VoteOption[] = [
  {
    value: "yes",
    label: "Yes",
    activeClasses: "border-free bg-free-subtle text-free ring-2 ring-free",
    dotClass: "bg-free",
  },
  {
    value: "if_need_be",
    label: "If need be",
    activeClasses:
      "border-partial bg-partial-subtle text-partial ring-2 ring-partial",
    dotClass: "bg-partial",
  },
  {
    value: "no",
    label: "No",
    activeClasses: "border-busy bg-busy-subtle text-busy ring-2 ring-busy",
    dotClass: "bg-busy",
  },
];

/** Format a plain YYYY-MM-DD as e.g. "Sat, Aug 9" (local noon, no TZ rollover). */
function formatDay(date: string): string {
  const d = new Date(`${date}T12:00:00`);
  if (Number.isNaN(d.getTime())) return date;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(d);
}

/** Label a date range: a single day, or "start – end" when they differ. */
function formatRange(option: PollOption): string {
  const start = formatDay(option.start_date);
  if (!option.end_date || option.end_date === option.start_date) {
    return start;
  }
  return `${start} – ${formatDay(option.end_date)}`;
}

type PollVoteFormProps = {
  inviteId: string;
  /** Proposed date ranges to vote on. */
  options: PollOption[];
  /** Names the host pre-added to the invite. Shown in the dropdown. */
  guests: InviteGuest[];
  /** Host's first name, used in the context copy. */
  hostName: string | null;
};

export function PollVoteForm({
  inviteId,
  options,
  guests,
  hostName,
}: PollVoteFormProps) {
  // When the host curated a guest list we use a dropdown; otherwise fall back to
  // a free-text name field so the flow still works.
  const hasGuestList = guests.length > 0;

  const [name, setName] = useState("");
  // option id -> chosen vote. Guests vote per range; unanswered ranges block
  // submit so a partial ballot can't slip through.
  const [votes, setVotes] = useState<Record<string, Vote>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allAnswered =
    options.length > 0 && options.every((o) => votes[o.id] !== undefined);
  const canSubmit = name.trim().length > 0 && allAnswered && !submitting;

  function setVote(optionId: string, value: Vote) {
    setVotes((prev) => ({ ...prev, [optionId]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    setError(null);

    // Persist the whole ballot via the `submit_web_poll_vote` SECURITY DEFINER
    // RPC. These visitors are unauthenticated, so a direct insert with the anon
    // key would be blocked by RLS. The RPC runs as its owner but only exposes
    // this validated insert: it checks the poll invite exists, verifies the name
    // is on the host's guest list, confirms every option belongs to this poll,
    // and enforces the allowed vote values — the tables stay locked.
    const supabase = createClient();
    const { error: rpcError } = await supabase.rpc("submit_web_poll_vote", {
      p_invite_id: inviteId,
      p_guest_name: name.trim(),
      p_votes: options.map((o) => ({
        poll_option_id: o.id,
        vote: votes[o.id],
      })),
      p_user_agent:
        typeof navigator !== "undefined" ? navigator.userAgent : null,
    });

    setSubmitting(false);

    if (rpcError) {
      setError("Something went wrong saving your votes. Please try again.");
      return;
    }

    setSubmitted(true);
  }

  // After submitting, swap the form for a thank-you + download upsell.
  if (submitted) {
    return (
      <section className="mt-6 rounded-card bg-surface p-6 text-center shadow-sm ring-1 ring-border">
        <h2 className="text-xl font-semibold text-foreground">
          Thanks for voting, {name.trim()}! 🎉
        </h2>
        <p className="mt-2 text-muted-foreground">
          Your availability has been shared with the group. Get the full FREELY
          app to plan trips, schedule, and never miss a getaway.
        </p>

        {/* Placeholder "Download FREELY" upsell CTA.
            TODO: deep-link / smart App Store + Play Store buttons here. */}
        <button
          type="button"
          className="mt-5 w-full rounded-button bg-primary px-5 py-3 font-semibold text-white transition-colors hover:bg-primary-hover"
        >
          Download FREELY
        </button>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 rounded-card bg-surface p-6 shadow-sm ring-1 ring-border"
    >
      {/* Product context copy — frames why the visitor is here. */}
      <p className="text-sm text-muted-foreground">
        {hostName ? `${hostName} is` : "The group is"} using FREELY to pick dates
        for a trip. Mark which ranges work for you below.
      </p>

      <h2 className="mt-4 text-xl font-semibold text-foreground">
        When are you free?
      </h2>

      {/* Name: dropdown when the host curated a guest list, else free text. */}
      <label className="mt-5 block">
        <span className="text-sm font-medium text-foreground">Your name</span>
        {hasGuestList ? (
          <select
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 w-full appearance-none rounded-input border border-border bg-surface-muted px-4 py-3 text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary-subtle"
          >
            <option value="" disabled>
              Select your name…
            </option>
            {guests.map((guest) => (
              <option key={guest.id} value={guest.display_name}>
                {guest.display_name}
              </option>
            ))}
          </select>
        ) : (
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Alex"
            autoComplete="name"
            className="mt-1.5 w-full rounded-input border border-border bg-surface-muted px-4 py-3 text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary-subtle"
          />
        )}
      </label>

      {/* One vote row per proposed date range. */}
      {options.length > 0 ? (
        <ul className="mt-6 space-y-5">
          {options.map((option) => {
            const selected = votes[option.id];
            return (
              <li key={option.id}>
                <p className="text-sm font-medium text-foreground">
                  {formatRange(option)}
                </p>
                <div
                  role="group"
                  aria-label={`Your availability for ${formatRange(option)}`}
                  className="mt-2 grid grid-cols-3 gap-3"
                >
                  {VOTE_OPTIONS.map((vo) => {
                    const isActive = selected === vo.value;
                    return (
                      <button
                        key={vo.value}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setVote(option.id, vo.value)}
                        className={[
                          // min-h-[44px] meets the mobile touch-target guideline;
                          // touch-manipulation removes the 300ms tap delay.
                          "flex min-h-[44px] items-center justify-center gap-2 rounded-button border-2 px-2 py-2.5 text-center transition-colors touch-manipulation",
                          isActive
                            ? // Selected look is 100% driven by state (no
                              // :hover/:active that "sticks" on touch screens).
                              vo.activeClasses
                            : "border-border bg-surface text-muted-foreground",
                        ].join(" ")}
                      >
                        <span
                          className={`h-3 w-3 rounded-full ${vo.dotClass}`}
                          aria-hidden
                        />
                        <span className="text-sm font-semibold">
                          {vo.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-6 text-muted-foreground">
          The host hasn&apos;t added any dates to this poll yet. Check back soon.
        </p>
      )}

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-input bg-busy-subtle px-4 py-3 text-sm text-busy"
        >
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={!canSubmit}
        className="mt-6 min-h-[44px] w-full rounded-button bg-primary px-5 py-3 font-semibold text-white transition-colors touch-manipulation hover:bg-primary-hover active:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Submitting…" : "Submit votes"}
      </button>
    </form>
  );
}
