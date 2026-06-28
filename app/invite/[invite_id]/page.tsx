import type { Metadata } from "next";
import { getWebInvite, type WebInvite } from "./event";
import { getWebPoll } from "./poll";
import { RsvpForm } from "@/components/RsvpForm";
import { PollVoteForm } from "@/components/PollVoteForm";

type PageProps = {
  // In Next.js 16, route `params` are async and must be awaited.
  params: Promise<{ invite_id: string }>;
};

/** Format the event's calendar date, e.g. "Saturday, August 9". */
function formatDate(date: string | null): string | null {
  if (!date) return null;
  // `date` is a plain YYYY-MM-DD; parse as local noon to avoid TZ rollover.
  const d = new Date(`${date}T12:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(d);
}

/** Format the time window, e.g. "3:00 PM – 6:00 PM", or null when all-day. */
function formatTimeWindow(invite: WebInvite): string | null {
  if (invite.is_all_day) return "All day";
  if (!invite.start_time) return null;

  const fmt = (t: string) => {
    const d = new Date(`1970-01-01T${t}`);
    if (Number.isNaN(d.getTime())) return t;
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }).format(d);
  };

  return invite.end_time
    ? `${fmt(invite.start_time)} – ${fmt(invite.end_time)}`
    : fmt(invite.start_time);
}

/** Human title for the invite, built from host + date (no title column exists). */
function buildTitle(invite: WebInvite): string {
  const host = invite.host_name?.trim();
  const date = formatDate(invite.event_date);
  if (host && date) return `${host} is free on ${date}`;
  if (host) return `${host} sent you an invite`;
  if (date) return `You're invited — ${date}`;
  return "You're invited";
}

/** Whether the invite carries any renderable event detail (date/time/free-day). */
function hasEventDetails(invite: WebInvite): boolean {
  return Boolean(
    invite.event_date ||
      invite.start_time ||
      invite.is_all_day ||
      invite.is_free_day
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { invite_id: inviteId } = await params;
  const invite = await getWebInvite(inviteId);

  if (!invite) {
    return {
      title: "You're invited · FREELY",
      description: "View the details and let everyone know if you can make it.",
    };
  }

  const title = `${buildTitle(invite)} · FREELY`;
  const description =
    "Tap to see the details and share your availability — Green, Orange, or Red.";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "FREELY",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default async function InvitePage({ params }: PageProps) {
  const { invite_id: inviteId } = await params;
  const invite = await getWebInvite(inviteId);

  if (!invite) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-semibold text-foreground">
          Invite not found
        </h1>
        <p className="mt-2 text-muted-foreground">
          This invite link may have expired or been removed.
        </p>
      </main>
    );
  }

  // A share invite points at EITHER an event or a group poll. Poll shares carry
  // a `poll_id` and no event details, so we render the date-poll voting flow
  // instead of the event RSVP form (which is the wrong interaction for a poll).
  // Poll details (proposed date ranges + host name) come from the `get_web_poll`
  // RPC; `polls` has no display title, so the host name drives the heading.
  const isPoll = Boolean(invite.poll_id) && !hasEventDetails(invite);

  if (isPoll) {
    const poll = await getWebPoll(inviteId);

    return (
      <main className="mx-auto flex w-full max-w-md flex-col px-6 py-10">
        <section className="rounded-card bg-surface p-6 shadow-sm ring-1 ring-border">
          <p className="text-sm font-medium uppercase tracking-wide text-primary-muted">
            You&apos;re invited to vote
          </p>

          <h1 className="mt-2 text-3xl font-semibold leading-tight text-foreground">
            {invite.host_name
              ? `${invite.host_name} started a group poll`
              : "You've been added to a group poll"}
          </h1>

          <p className="mt-4 text-muted-foreground">
            The group is picking dates for a trip. Let everyone know which dates
            work for you.
          </p>
        </section>

        {/* Interactive date-poll voting (Client Component). If the poll can't be
            resolved (deleted, or the share isn't really a poll), fall back to a
            download CTA rather than an empty form. */}
        {poll ? (
          <PollVoteForm
            inviteId={invite.invite_id}
            options={poll.options}
            guests={invite.guests}
            hostName={invite.host_name}
          />
        ) : (
          <a
            href="#download"
            className="mt-6 block w-full rounded-button bg-primary px-5 py-3 text-center font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            Download FREELY to vote
          </a>
        )}
      </main>
    );
  }

  const dateLabel = formatDate(invite.event_date);
  const timeLabel = formatTimeWindow(invite);
  const showEventDetails = hasEventDetails(invite);

  return (
    <main className="mx-auto flex w-full max-w-md flex-col px-6 py-10">
      {/* --- Event details (server-rendered shell) --- */}
      <section className="rounded-card bg-surface p-6 shadow-sm ring-1 ring-border">
        <p className="text-sm font-medium uppercase tracking-wide text-primary-muted">
          You&apos;re invited
        </p>

        <h1 className="mt-2 text-3xl font-semibold leading-tight text-foreground">
          {buildTitle(invite)}
        </h1>

        {invite.host_name ? (
          <p className="mt-1 text-muted-foreground">
            Hosted by {invite.host_name}
          </p>
        ) : null}

        {showEventDetails ? (
          <>
            <dl className="mt-6 space-y-3">
              {dateLabel ? (
                <div className="flex items-start gap-3">
                  <dt className="w-16 shrink-0 text-sm font-medium text-muted-foreground">
                    When
                  </dt>
                  <dd className="text-foreground">{dateLabel}</dd>
                </div>
              ) : null}

              {timeLabel ? (
                <div className="flex items-start gap-3">
                  <dt className="w-16 shrink-0 text-sm font-medium text-muted-foreground">
                    Time
                  </dt>
                  <dd className="text-foreground">{timeLabel}</dd>
                </div>
              ) : null}
            </dl>

            {invite.is_free_day ? (
              <p className="mt-6 inline-flex items-center gap-2 rounded-button bg-free-subtle px-3 py-1.5 text-sm font-medium text-free">
                <span className="h-2 w-2 rounded-full bg-free" aria-hidden />
                Free day — open to plans
              </p>
            ) : null}
          </>
        ) : (
          /* Invite exists but has no linked event details yet. Render a clean
             fallback rather than an empty card or "undefined". */
          <p className="mt-6 text-muted-foreground">
            {invite.host_name
              ? `${invite.host_name} wants to make plans with you. Let them know if you're free.`
              : "Someone wants to make plans with you. Let them know if you're free."}
          </p>
        )}
      </section>

      {/* --- Interactive RSVP (Client Component) --- */}
      {/* Pass the invite id (RPC key), the host-curated guest list, and the
          host's name for the context copy. */}
      <RsvpForm
        inviteId={invite.invite_id}
        guests={invite.guests}
        hostName={invite.host_name}
      />
    </main>
  );
}
