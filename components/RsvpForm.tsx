"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type { InviteGuest } from "@/app/invite/[invite_id]/event";

/**
 * Traffic-light availability values for an RSVP.
 *   green  = Free      (can definitely make it)
 *   orange = Partial   (maybe / part of the time)
 *   red    = Busy      (can't make it)
 */
type Availability = "green" | "orange" | "red";

type AvailabilityOption = {
  value: Availability;
  label: string;
  helper: string;
  /**
   * Tailwind classes for the SELECTED state. Deliberately heavy — a solid
   * colored border PLUS a same-color ring, a tinted fill, and bold text — so the
   * selection reads as unmistakably "on" even on a bright phone screen, where
   * the faint `-subtle` fill alone could look like nothing happened. This is the
   * only thing that lights a button: it's bound to React state, never to
   * `:hover`/`:focus`/`:active`.
   */
  activeClasses: string;
  dotClass: string;
};

const OPTIONS: AvailabilityOption[] = [
  {
    value: "green",
    label: "Free",
    helper: "I can make it",
    activeClasses: "border-free bg-free-subtle text-free ring-2 ring-free",
    dotClass: "bg-free",
  },
  {
    value: "orange",
    label: "Partial",
    helper: "Maybe / part of it",
    activeClasses: "border-partial bg-partial-subtle text-partial ring-2 ring-partial",
    dotClass: "bg-partial",
  },
  {
    value: "red",
    label: "Busy",
    helper: "Can't make it",
    activeClasses: "border-busy bg-busy-subtle text-busy ring-2 ring-busy",
    dotClass: "bg-busy",
  },
];

type RsvpFormProps = {
  inviteId: string;
  /** Names the host pre-added to the invite. Shown in the dropdown. */
  guests: InviteGuest[];
  /** Host's first name, used in the context copy. */
  hostName: string | null;
};

export function RsvpForm({ inviteId, guests, hostName }: RsvpFormProps) {
  // When the host curated a guest list we use a dropdown; otherwise fall back
  // to a free-text name field so the flow still works.
  const hasGuestList = guests.length > 0;

  const [name, setName] = useState("");
  const [selection, setSelection] = useState<Availability | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = name.trim().length > 0 && selection !== null && !submitting;
  const showNote = selection === "orange";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || selection === null) return;

    setSubmitting(true);
    setError(null);

    // Persist the anonymous RSVP via the `submit_web_rsvp` SECURITY DEFINER
    // RPC. These visitors are unauthenticated, so a direct table insert with
    // the anon key would be blocked by RLS. The RPC runs as its owner, but
    // only exposes this validated insert: it checks the invite exists, verifies
    // the name is on the host's guest list, enforces the traffic-light value,
    // and bounds the note — the tables stay locked.
    const supabase = createClient();
    const { error: rpcError } = await supabase.rpc("submit_web_rsvp", {
      p_invite_id: inviteId,
      p_guest_name: name.trim(),
      p_availability: selection,
      // Only meaningful for "Partial"; harmless otherwise.
      p_note: showNote ? note.trim() || null : null,
      p_user_agent:
        typeof navigator !== "undefined" ? navigator.userAgent : null,
    });

    setSubmitting(false);

    if (rpcError) {
      setError("Something went wrong sending your RSVP. Please try again.");
      return;
    }

    setSubmitted(true);
  }

  // After submitting, swap the form for the download upsell.
  if (submitted) {
    return (
      <section className="mt-6 rounded-card bg-surface p-6 text-center shadow-sm ring-1 ring-border">
        <h2 className="text-xl font-semibold text-foreground">
          Thanks, {name.trim()}! 🎉
        </h2>
        <p className="mt-2 text-muted-foreground">
          Your response has been noted. Get the full FREELY app to plan,
          schedule, and never miss a getaway.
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
        {hostName ? `${hostName} is` : "Someone is"} using FREELY to figure out
        when everyone is free. Drop your availability below.
      </p>

      <h2 className="mt-4 text-xl font-semibold text-foreground">
        Can you make it?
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

      {/* Traffic-light selector */}
      <fieldset className="mt-5">
        <legend className="text-sm font-medium text-foreground">
          Your availability
        </legend>
        <div className="mt-2 grid grid-cols-3 gap-3">
          {OPTIONS.map((option) => {
            const isActive = selection === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelection(option.value)}
                className={[
                  // min-h-[44px] meets the mobile touch-target guideline.
                  // touch-manipulation removes the 300ms tap delay / double-tap
                  // zoom that makes these feel unresponsive on mobile Safari.
                  "flex min-h-[44px] flex-col items-center justify-center gap-1.5 rounded-button border-2 px-2 py-3 text-center transition-colors touch-manipulation",
                  isActive
                    ? // Selected look is 100% driven by `isActive` (React state).
                      option.activeClasses
                    : // Unselected: a plain resting style. NO hover:/active:/focus:
                      // pseudo-classes change the border here — on touch screens
                      // those "stick" after a tap or flash on press-and-release,
                      // which read as the selection appearing then vanishing. The
                      // ONLY thing that lights a button is the state above.
                      "border-border bg-surface text-muted-foreground",
                ].join(" ")}
              >
                <span
                  className={`h-4 w-4 rounded-full ${option.dotClass}`}
                  aria-hidden
                />
                <span className="text-sm font-semibold">{option.label}</span>
                <span className="text-xs">{option.helper}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Clarification note — only for "Partial" availability. */}
      {showNote ? (
        <label className="mt-5 block">
          <span className="text-sm font-medium text-foreground">
            When are you free? <span className="text-muted-foreground">(Optional)</span>
          </span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="e.g. Free after 6pm, or only Saturday morning"
            maxLength={500}
            className="mt-1.5 w-full resize-none rounded-input border border-border bg-surface-muted px-4 py-3 text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary-subtle"
          />
        </label>
      ) : null}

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
        {submitting ? "Sending…" : "Send RSVP"}
      </button>
    </form>
  );
}
