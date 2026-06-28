import Image from "next/image";
import Link from "next/link";

/** Intrinsic size of public/wordmark-transparent.png (900×280, ~3.21:1). */
const WORDMARK_W = 900;
const WORDMARK_H = 280;

/**
 * FREELY wordmark.
 *
 * Two render modes:
 *  - `variant="image"` (default): the bespoke `wordmark-transparent.png` brand
 *    asset via `next/image`. Used in the site header / nav. Set `priority` to
 *    eagerly load it (it's above the fold).
 *  - `variant="text"`: a wide-tracked lowercase "freely" in the primary green.
 *    Re-themes with the CSS tokens and needs no asset — handy in dense spots
 *    like the footer brand row.
 *
 * `href` defaults to home so it doubles as a nav link; pass `asLink={false}`
 * to render the bare mark (e.g. when it already sits inside another link).
 */
export function Wordmark({
  className = "",
  asLink = true,
  variant = "image",
  priority = false,
  /** Rendered height in px for the image variant; width scales to aspect. */
  height = 28,
}: {
  className?: string;
  asLink?: boolean;
  variant?: "image" | "text";
  priority?: boolean;
  height?: number;
}) {
  const mark =
    variant === "image" ? (
      <Image
        src="/wordmark-transparent.png"
        alt="FREELY"
        width={WORDMARK_W}
        height={WORDMARK_H}
        // Eager-load the header logo (above the fold). `preload` replaces the
        // deprecated `priority` prop in Next.js 16.
        preload={priority}
        // Fix the rendered height via inline style and let the width follow the
        // intrinsic 3.21:1 aspect ratio (`width: auto`) so the mark never
        // distorts. We avoid a `h-[${height}px]` Tailwind class because v4
        // can't generate arbitrary utilities from a runtime value.
        className={`w-auto ${className}`}
        style={{ height, width: "auto" }}
      />
    ) : (
      <span
        className={`font-semibold lowercase tracking-tight text-primary ${className}`}
      >
        freely
      </span>
    );

  if (!asLink) return mark;

  return (
    <Link href="/" aria-label="FREELY home" className="inline-flex items-center">
      {mark}
    </Link>
  );
}
