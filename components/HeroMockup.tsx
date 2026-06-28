/**
 * HeroMockup — a conceptual, risograph-style poster (NOT a phone screenshot).
 *
 * The idea of FREELY drawn as a graphic: three overlapping circles, each one a
 * friend's free time, printed in the Earthy traffic-light inks. Where all three
 * overlap, a clean green disc is knocked out of the muddy center — the single
 * window when *everyone* is free. Flat fills, `multiply` ink blending, a touch
 * of plate "misregistration", and a hard offset shadow give it a printed, made-
 * by-people feel rather than a glossy product render.
 *
 * Colors are the documented Earthy tokens from app/globals.css, inlined because
 * SVG `fill` can't consume Tailwind utilities. Each is labelled to its token.
 */

// Earthy tokens (kept in sync with @theme in app/globals.css).
const C = {
  surface: "#ffffff", // --color-surface (poster paper)
  bg: "#f7f5ef", // --color-background
  border: "#e2ddd1", // --color-border
  primary: "#4a6b4f", // --color-primary
  foreground: "#2b2a26", // --color-foreground (ink lines, hard shadow)
  muted: "#6b675e", // --color-muted-foreground (captions)
  free: "#4a8a5c", // --color-free (green ink)
  partial: "#d99a2b", // --color-partial (gold ink)
  busy: "#c0492f", // --color-busy (red ink)
};

// Three friends' "free time" lobes, arranged as a Venn. Centers form a triangle
// so all three meet in the middle; labels sit on each solo (non-overlapping)
// lobe. Hand-placed, not generated, so the composition feels intentional.
const LOBES = [
  { cx: 200, cy: 158, ink: C.free, label: "You", lx: 200, ly: 112 },
  { cx: 150, cy: 244, ink: C.partial, label: "Sam", lx: 112, ly: 268 },
  { cx: 250, cy: 244, ink: C.busy, label: "Mia", lx: 288, ly: 268 },
];
const R = 96;

export function HeroMockup({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 420 460"
      role="img"
      aria-label="A risograph-style poster of three overlapping circles — each a friend's free time — meeting in a clean green center marked with a check: the moment everyone is free."
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Faint print grain — sparse dots, very low opacity. */}
        <pattern
          id="grain"
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1" cy="1" r="0.6" fill={C.foreground} opacity="0.05" />
        </pattern>
      </defs>

      {/* Hard offset "shadow" plate behind the poster (no blur — printed feel). */}
      <rect x="22" y="26" width="380" height="412" rx="6" fill={C.foreground} />

      {/* Poster paper + ink keyline. */}
      <rect
        x="14"
        y="14"
        width="380"
        height="412"
        rx="6"
        fill={C.surface}
        stroke={C.foreground}
        strokeWidth="2.5"
      />

      {/* Editorial index caption, top-left. */}
      <text
        x="34"
        y="48"
        fontFamily="ui-monospace, monospace"
        fontSize="11"
        letterSpacing="2"
        fill={C.muted}
      >
        FIG. 01
      </text>

      {/* Misregistration: a faint offset duplicate of each lobe, as if a print
          plate landed a hair off-register. Drawn under the inked lobes. */}
      {LOBES.map((l, i) => (
        <circle
          key={`reg-${i}`}
          cx={l.cx + 4}
          cy={l.cy - 4}
          r={R}
          fill="none"
          stroke={l.ink}
          strokeWidth="2"
          opacity="0.25"
        />
      ))}

      {/* The three inked lobes. `multiply` blends the overlaps like real riso
          ink, producing earthy olive/amber/terracotta where schedules collide. */}
      <g style={{ mixBlendMode: "multiply" }}>
        {LOBES.map((l, i) => (
          <circle key={`lobe-${i}`} cx={l.cx} cy={l.cy} r={R} fill={l.ink} opacity="0.85" />
        ))}
      </g>

      {/* Friend labels on each solo lobe (white reads on the saturated ink). */}
      {LOBES.map((l, i) => (
        <text
          key={`lab-${i}`}
          x={l.lx}
          y={l.ly}
          textAnchor="middle"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          fontSize="15"
          fontWeight="700"
          fill={C.surface}
        >
          {l.label}
        </text>
      ))}

      {/* "Everyone free" core: cream halo knocks out the muddy triple-overlap so
          a clean green disc + check pops as the answer. Centered on the lobes'
          centroid (≈ 200, 215). */}
      <circle cx="200" cy="215" r="46" fill={C.surface} />
      <circle cx="200" cy="215" r="35" fill={C.free} />
      <path
        d="M184 215 l11 11 l21 -24"
        fill="none"
        stroke={C.surface}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Grain overlay, clipped to the poster paper. */}
      <rect x="14" y="14" width="380" height="412" rx="6" fill="url(#grain)" />

      {/* Poster baseline — the concept in plain words. */}
      <text
        x="204"
        y="400"
        textAnchor="middle"
        fontFamily="ui-monospace, monospace"
        fontSize="13"
        letterSpacing="3"
        fontWeight="600"
        fill={C.foreground}
      >
        WHEN EVERYONE IS FREE
      </text>
    </svg>
  );
}
