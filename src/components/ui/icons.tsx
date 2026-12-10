/**
 * Small line icons used by the shared components. All decorative
 * (aria-hidden); controls that show only an icon carry their own aria-label.
 */
type IconProps = { className?: string; size?: number };

/** → arrow used at the end of rows, tiles and "See all" links. */
export function ArrowRight({ className = "", size = 20 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 10h13M11 5l5 5-5 5" />
    </svg>
  );
}

export function SearchIcon({ className = "", size = 20 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      aria-hidden="true"
      className={className}
    >
      <circle cx="8.5" cy="8.5" r="5.75" />
      <path d="M13 13l4.5 4.5" />
    </svg>
  );
}

export function CameraIcon({ className = "", size = 20 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h3l1.5-2.5h6L16.5 7h3A1.5 1.5 0 0 1 21 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z" />
      <circle cx="12" cy="13.5" r="3.75" />
    </svg>
  );
}

export function PhoneIcon({ className = "", size = 18 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4.5 2.5h3l1.5 4-2 1.25a9 9 0 0 0 5.25 5.25L13.5 11l4 1.5v3a1.5 1.5 0 0 1-1.5 1.5A13.5 13.5 0 0 1 3 4a1.5 1.5 0 0 1 1.5-1.5z" />
    </svg>
  );
}

export function CheckIcon({ className = "", size = 18 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  );
}
