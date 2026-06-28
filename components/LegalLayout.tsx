import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Wordmark } from "./Wordmark";

/**
 * Shared shell for text-heavy legal documents (Privacy, Terms).
 *
 * The Tailwind Typography (`prose`) plugin isn't installed in this project, so
 * instead of relying on it we provide hand-tuned, theme-compliant defaults for
 * the document body via the `legal-doc` class (see app/globals.css): readable
 * measure, generous line-height, spaced headings, and Earthy text colors. Page
 * content is just plain <h2>/<p>/<ul> — no per-element class soup.
 */
export function LegalLayout({
  title,
  lastUpdated,
  children,
}: {
  title: string;
  lastUpdated: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col bg-background">
      <header className="border-b border-foreground/15 bg-[#F5F1E8]">
        <div className="mx-auto flex w-full max-w-prose items-center px-6 py-5">
          <Wordmark priority height={32} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-prose flex-1 px-6 py-12">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mt-3 font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
          Last updated: {lastUpdated}
        </p>

        <div className="legal-doc mt-10">{children}</div>
      </main>

      <Footer />
    </div>
  );
}
