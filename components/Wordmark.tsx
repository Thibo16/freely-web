import Link from "next/link";

/**
 * Text-based FREELY wordmark. The app brands itself with a wide-tracked
 * lowercase "freely" in the primary forest green; we mirror that here rather
 * than ship a logo asset, so the mark re-themes with the CSS tokens.
 *
 * `href` defaults to home so it doubles as a nav link; pass `asLink={false}`
 * to render plain text (e.g. inside the footer's own brand row).
 */
export function Wordmark({
  className = "",
  asLink = true,
}: {
  className?: string;
  asLink?: boolean;
}) {
  const mark = (
    <span
      className={`font-semibold lowercase tracking-tight text-primary ${className}`}
    >
      freely
    </span>
  );

  if (!asLink) return mark;

  return (
    <Link href="/" aria-label="FREELY home" className="inline-flex">
      {mark}
    </Link>
  );
}
