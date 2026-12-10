/**
 * Drawn stand-in for the boat diagram photo: a plain side profile of a center console boat
 * (bow at left, outboard at right) in the 1000 × 562.5 space the hotspots use, so each
 * hotspot's tx/ty lands on a sensible part: prop and anode on the lower unit, trim tab at the
 * foot of the transom, VHF antenna on the T-top, speaker pod under it, fender on the side.
 * Shapes are one or two steps lighter than the navy-surface stage. Decorative only: the
 * numbered list under the stage carries the content.
 */

const hull = "#21404a";
const hullLow = "#1a353e";
const part = "#2a4d58";
const line = "#3e6574";
const tube = "#4b7180";

const hullPath = "M60 232 C 140 270, 220 286, 300 287 L814 290 L800 438 L360 436 C 230 432, 120 372, 60 232 Z";

export function BoatSilhouette({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 562.5" aria-hidden="true" focusable="false" className={className}>
      {/* Waterline */}
      <line x1="0" y1="404" x2="1000" y2="404" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="2" />

      {/* T-top: legs, canopy, speaker pod, VHF antenna */}
      <path d="M474 214 L486 138 M552 214 L590 138 M600 288 L612 138" stroke={tube} strokeWidth="5" strokeLinecap="round" fill="none" />
      <rect x="436" y="126" width="220" height="16" rx="8" fill={part} stroke={line} strokeWidth="2" />
      <line x1="520" y1="142" x2="520" y2="150" stroke={tube} strokeWidth="4" />
      <rect x="507" y="148" width="26" height="34" rx="11" fill={part} stroke={line} strokeWidth="2" />
      <rect x="622" y="118" width="16" height="9" rx="2" fill={part} stroke={line} strokeWidth="2" />
      <line x1="630" y1="120" x2="662" y2="24" stroke={tube} strokeWidth="4" strokeLinecap="round" />

      {/* Bow rail */}
      <path
        d="M76 228 C 150 252, 230 264, 338 266 M128 246 L128 264 M200 258 L200 276 M272 264 L272 284 M338 266 L338 287"
        stroke={tube}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />

      {/* Front-of-console seat (life jacket locker), console, windscreen, leaning post */}
      <rect x="390" y="244" width="64" height="12" rx="6" fill={line} />
      <rect x="394" y="254" width="56" height="34" rx="3" fill={part} stroke={line} strokeWidth="2" />
      <path d="M452 288 L466 214 L562 214 L562 288 Z" fill={part} stroke={line} strokeWidth="2" strokeLinejoin="round" />
      <path d="M468 212 L490 176 L548 176 L558 212 Z" fill="#ffffff" fillOpacity="0.06" stroke={line} strokeWidth="2" strokeLinejoin="round" />
      <rect x="578" y="226" width="56" height="12" rx="6" fill={line} />
      <rect x="586" y="236" width="40" height="52" rx="3" fill={part} stroke={line} strokeWidth="2" />

      {/* Hull: topsides, darker bottom under a stripe, outline, rub rail */}
      <defs>
        <clipPath id="bfb-boat-hull">
          <path d={hullPath} />
        </clipPath>
      </defs>
      <path d={hullPath} fill={hull} />
      <g clipPath="url(#bfb-boat-hull)">
        <rect x="0" y="392" width="1000" height="60" fill={hullLow} />
        <rect x="0" y="386" width="1000" height="5" fill={line} />
      </g>
      <path d={hullPath} fill="none" stroke={line} strokeWidth="2" strokeLinejoin="round" />
      <path d="M64 236 C 142 274, 222 292, 300 294 L813 297" stroke={tube} strokeWidth="6" strokeLinecap="round" fill="none" />

      {/* Shore power inlet */}
      <circle cx="754" cy="300" r="6" fill={part} stroke={tube} strokeWidth="2" />

      {/* Fender hanging off the rail */}
      <line x1="182" y1="262" x2="182" y2="276" stroke={tube} strokeWidth="2" />
      <rect x="170" y="274" width="24" height="62" rx="12" fill={part} stroke={tube} strokeWidth="2" />

      {/* Trim tab at the foot of the transom */}
      <path d="M800 428 L836 432 L836 438 L800 438 Z" fill={part} stroke={tube} strokeWidth="2" strokeLinejoin="round" />
      <line x1="806" y1="404" x2="824" y2="430" stroke={tube} strokeWidth="3" />

      {/* Outboard: bracket, cowling, midsection, cavitation plate, gearcase, anode, skeg, prop */}
      <rect x="812" y="296" width="28" height="30" rx="3" fill={part} stroke={line} strokeWidth="2" />
      <rect x="830" y="216" width="72" height="80" rx="18" fill={part} stroke={line} strokeWidth="2" />
      <path d="M850 296 L888 296 L884 404 L856 404 Z" fill={part} stroke={line} strokeWidth="2" strokeLinejoin="round" />
      <rect x="840" y="400" width="80" height="9" rx="4" fill={line} />
      <rect x="856" y="408" width="54" height="30" rx="14" fill={part} stroke={line} strokeWidth="2" />
      <rect x="883" y="412" width="16" height="9" rx="3" fill={tube} />
      <path d="M868 436 L892 436 L884 470 L874 470 Z" fill={part} stroke={line} strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="921" cy="401" rx="6" ry="21" fill={part} stroke={tube} strokeWidth="2" />
      <ellipse cx="921" cy="447" rx="6" ry="21" fill={part} stroke={tube} strokeWidth="2" />
      <rect x="908" y="417" width="22" height="14" rx="7" fill={tube} />
    </svg>
  );
}
