/**
 * Inline SVG versions of the Material Symbols the Stitch exports use (search, location_on,
 * lock, star, photo_camera, call, check), so the site needs no icon font.
 * All are decorative (aria-hidden); a control that shows only an icon carries its own label.
 * Size follows the font size (1em) unless `size` is given.
 */
type IconProps = { className?: string; size?: number | string };

function Svg({ className, size = "1em", d }: IconProps & { d: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 -960 960 960"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={d} />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Svg
      {...props}
      d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z"
    />
  );
}

export function LocationIcon(props: IconProps) {
  return (
    <Svg
      {...props}
      d="M480-480q33 0 56.5-23.5T560-560q0-33-23.5-56.5T480-640q-33 0-56.5 23.5T400-560q0 33 23.5 56.5T480-480Zm0 294q122-112 181-203.5T720-552q0-109-69.5-178.5T480-800q-101 0-170.5 69.5T240-552q0 71 59 162.5T480-186Zm0 106Q319-217 239.5-334.5T160-552q0-150 96.5-239T480-880q127 0 223.5 89T800-552q0 100-79.5 217.5T480-80Zm0-480Z"
    />
  );
}

export function LockIcon(props: IconProps) {
  return (
    <Svg
      {...props}
      d="M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h40v-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h40q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm0-80h480v-400H240v400Zm240-120q33 0 56.5-23.5T560-360q0-33-23.5-56.5T480-440q-33 0-56.5 23.5T400-360q0 33 23.5 56.5T480-280ZM360-640h240v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80ZM240-160v-400 400Z"
    />
  );
}

/** Filled star (Material "star" with FILL 1), as on the Stitch detailer cards. */
export function StarIcon(props: IconProps) {
  return <Svg {...props} d="m233-80 65-281L80-550l288-25 112-265 112 265 288 25-218 189 65 281-247-149L233-80Z" />;
}

export function CameraIcon(props: IconProps) {
  return (
    <Svg
      {...props}
      d="M480-260q75 0 127.5-52.5T660-440q0-75-52.5-127.5T480-620q-75 0-127.5 52.5T300-440q0 75 52.5 127.5T480-260Zm0-80q-42 0-71-29t-29-71q0-42 29-71t71-29q42 0 71 29t29 71q0 42-29 71t-71 29ZM160-120q-33 0-56.5-23.5T80-200v-480q0-33 23.5-56.5T160-760h126l74-80h240l74 80h126q33 0 56.5 23.5T880-680v480q0 33-23.5 56.5T800-120H160Zm0-80h640v-480H638l-73-80H395l-73 80H160v480Zm320-240Z"
    />
  );
}

export function PhoneIcon(props: IconProps) {
  return (
    <Svg
      {...props}
      d="M798-120q-125 0-247-54.5T329-329Q229-429 174.5-551T120-798q0-18 12-30t30-12h162q14 0 25 9.5t13 22.5l26 140q2 16-1 27t-11 19l-97 98q20 37 47.5 71.5T387-386q31 31 65 57.5t72 48.5l94-94q9-9 23.5-13.5T670-390l138 28q14 4 23 14.5t9 23.5v162q0 18-12 30t-30 12ZM241-600l66-66-17-94h-89q5 41 14 81t26 79Zm358 358q39 17 79.5 27t81.5 13v-88l-94-18-67 66ZM241-600Zm358 358Z"
    />
  );
}

export function CheckIcon(props: IconProps) {
  return <Svg {...props} d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z" />;
}

/**
 * The "→" the exports use at the end of rows and links (a text arrow in Barlow, not an icon).
 * Moves 4px right when its `group` is hovered, as in the exports. Display is up to the caller:
 * it is a flex item in the rows; pass "inline-block" when it sits in running text.
 */
export function Arrow({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-1 ${className}`}
    >
      →
    </span>
  );
}
