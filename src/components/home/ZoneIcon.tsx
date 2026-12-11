import type { ReactNode } from "react";
import type { ZoneIconName } from "@/lib/types";

/**
 * Line icons for the tabs above the boat diagram (24px grid, 1.6px stroke, take the text colour),
 * in the manner of the icon tabs on thumbtack.com.
 */
export function ZoneIcon({ name, className }: { name: ZoneIconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {icons[name]}
    </svg>
  );
}

const icons: Record<ZoneIconName, ReactNode> = {
  // Three-blade propeller.
  propeller: (
    <>
      {[0, 120, 240].map((r) => (
        <path key={r} transform={`rotate(${r} 12 12)`} d="M12 9.6c-1.7-2.5-1.7-5.6.4-6.9 2 .9 2.3 4.2 1 6.8" />
      ))}
      <circle cx="12" cy="12" r="2.2" />
    </>
  ),
  // Water drop with a ripple.
  drop: (
    <>
      <path d="M12 3.2S6 9.6 6 13.8a6 6 0 0 0 12 0c0-4.2-6-10.6-6-10.6Z" />
      <path d="M9.2 14.6c.9.7 1.9.7 2.8 0s1.9-.7 2.8 0" />
    </>
  ),
  // Battery with a bolt.
  battery: (
    <>
      <rect x="2.8" y="7" width="16" height="10" rx="2" />
      <path d="M21.2 10.5v3" />
      <path d="M11.6 9.2 9.4 12.4h3.2l-2.2 3.2" />
    </>
  ),
  // Antenna sending signal.
  antenna: (
    <>
      <circle cx="12" cy="9.5" r="1.4" />
      <path d="M12 11v10" />
      <path d="M9.2 6.6a4 4 0 0 0 0 5.8M14.8 6.6a4 4 0 0 1 0 5.8" />
      <path d="M6.5 4a7.6 7.6 0 0 0 0 11M17.5 4a7.6 7.6 0 0 1 0 11" />
    </>
  ),
  // Life ring.
  lifebuoy: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <circle cx="12" cy="12" r="3.8" />
      <path d="m5.9 5.9 3.4 3.4M14.7 14.7l3.4 3.4M18.1 5.9l-3.4 3.4M9.3 14.7l-3.4 3.4" />
    </>
  ),
  // Shine on a fresh finish.
  sparkle: (
    <>
      <path d="M10.5 3.5c.6 4 1.9 5.3 5.9 5.9-4 .6-5.3 1.9-5.9 5.9-.6-4-1.9-5.3-5.9-5.9 4-.6 5.3-1.9 5.9-5.9Z" />
      <path d="M17.6 13.6c.3 1.9.9 2.5 2.8 2.8-1.9.3-2.5.9-2.8 2.8-.3-1.9-.9-2.5-2.8-2.8 1.9-.3 2.5-.9 2.8-2.8Z" />
    </>
  ),
};
