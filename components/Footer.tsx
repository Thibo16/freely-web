import Link from "next/link";
import { Wordmark } from "./Wordmark";

/**
 * Site-wide footer. Shared by the landing page and the legal pages so the
 * Privacy / Terms documents are always one tap away. Pure server component —
 * no interactivity, just themed links.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-4 px-6 py-10 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Wordmark variant="text" className="text-base" />
          <span>© {year}</span>
        </div>

        <nav className="flex items-center gap-6 text-sm font-medium">
          <Link
            href="/privacy"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Privacy
          </Link>
          <Link
            href="/terms"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  );
}
