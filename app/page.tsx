import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Wordmark } from "@/components/Wordmark";
import { HeroMockup } from "@/components/HeroMockup";

export const metadata: Metadata = {
  title: "FREELY — Figure out when everyone is free",
  description:
    "FREELY is the frictionless way to find a time that works for the whole group. Share your availability, see everyone's at a glance, and lock in plans without the back-and-forth.",
};

/**
 * Flat, "pressable" CTA. No gradient, no blurred drop shadow — a solid Earthy
 * green with a hard ink offset shadow that collapses as you press, giving a
 * tactile, printed-button feel rather than the usual glossy SaaS hover.
 */
function PressCTA({
  children,
  href = "#download",
  className = "",
}: {
  children: React.ReactNode;
  href?: string;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={
        "inline-flex h-[52px] items-center justify-center gap-2 rounded-md border-2 border-foreground bg-primary px-7 text-base font-semibold text-white " +
        "shadow-[5px_5px_0_0_var(--color-foreground)] transition-all duration-100 " +
        "hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0_0_var(--color-foreground)] " +
        "active:translate-x-[5px] active:translate-y-[5px] active:shadow-none " +
        className
      }
    >
      {children}
    </a>
  );
}

/** Editorial "how it works" rows — numbered, rule-divided, NOT boxed cards. */
const STEPS: { n: string; dot: string; title: string; body: string }[] = [
  {
    n: "01",
    dot: "bg-free",
    title: "Mark yourself free",
    body: "One tap sets your availability. No calendars to wrangle, no events to create, no accounts to chase.",
  },
  {
    n: "02",
    dot: "bg-partial",
    title: "See the overlap",
    body: "Everyone's availability lands on a single shared view — bright green exactly where the group lines up.",
  },
  {
    n: "03",
    dot: "bg-busy",
    title: "Lock it in",
    body: "Pick the window that works and send it. Friends without the app just tap a link to RSVP — no download required.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-full flex-col bg-background">
      {/* Top bar — bespoke wordmark on the warm beige brand bar, sitting on a
          stark full-bleed rule. */}
      <header className="border-b border-foreground/15 bg-[#F5F1E8]">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
          {/* Brand mark — eager-loaded since it's above the fold (LCP-adjacent). */}
          <Wordmark priority height={32} />
          <a
            href="#download"
            className="text-sm font-semibold text-foreground underline decoration-2 underline-offset-4 transition-colors hover:text-primary"
          >
            Get the app
          </a>
        </div>
      </header>

      <main className="flex-1">
        {/* ── Hero — asymmetric: wide copy column, narrower art column. ──── */}
        <section className="mx-auto w-full max-w-6xl px-6">
          <div className="grid items-end gap-x-10 gap-y-12 pb-14 pt-16 sm:pt-24 lg:grid-cols-[1.35fr_1fr]">
            <div>
              {/* Kicker — plain tracked label, not a pill badge. */}
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Social scheduling for friends
              </p>

              {/* Big, confident display headline. */}
              <h1 className="mt-5 text-[2.75rem] font-semibold leading-[1.02] tracking-tight text-foreground text-balance sm:text-6xl lg:text-7xl">
                Figure out when everyone is free.
              </h1>

              <p className="mt-6 max-w-md text-lg leading-8 text-muted-foreground">
                FREELY turns the endless &ldquo;what days work for you?&rdquo;
                thread into one shared view. Set your availability, watch the
                group&rsquo;s overlap appear, and lock in plans in seconds.
              </p>

              {/* CTA — no email capture, no waitlist. */}
              <div id="download" className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
                <PressCTA>Coming soon to iOS &amp; Android</PressCTA>
                <span className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
                  Free to use · 2026
                </span>
              </div>
            </div>

            {/* Conceptual poster (hand-drawn SVG), set slightly askew like a
                pinned print rather than a centered product shot. */}
            <div className="flex justify-center lg:justify-end">
              <HeroMockup className="w-full max-w-[360px] -rotate-1" />
            </div>
          </div>
        </section>

        {/* ── How it works — editorial numbered list, rule-divided. ──────── */}
        <section className="border-y border-foreground/15 bg-surface">
          <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-20">
            <h2 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl">
              Three taps. Not three days of texting.
            </h2>

            <div className="mt-12">
              {STEPS.map((step, i) => (
                <div
                  key={step.n}
                  className={
                    "grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 py-8 sm:grid-cols-[5rem_1fr] sm:gap-x-10 " +
                    (i === 0 ? "border-t " : "") +
                    "border-b border-foreground/15"
                  }
                >
                  <span className="font-mono text-2xl font-medium tabular-nums text-muted-foreground sm:text-3xl">
                    {step.n}
                  </span>
                  <div className="max-w-xl">
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-block h-3 w-3 rounded-full ${step.dot}`}
                        aria-hidden
                      />
                      <h3 className="text-xl font-semibold text-foreground sm:text-2xl">
                        {step.title}
                      </h3>
                    </div>
                    <p className="mt-3 text-lg leading-8 text-muted-foreground">
                      {step.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Closing — big confident line + the pressable CTA. ──────────── */}
        <section className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-28">
          <div className="max-w-3xl">
            <h2 className="text-4xl font-semibold leading-[1.05] tracking-tight text-foreground text-balance sm:text-6xl">
              Stop guessing. Start planning.
            </h2>
            <p className="mt-6 max-w-md text-lg leading-8 text-muted-foreground">
              FREELY is launching soon. Ditch the scheduling group chat for good.
            </p>
            <div className="mt-9">
              <PressCTA>Coming soon to iOS &amp; Android</PressCTA>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
