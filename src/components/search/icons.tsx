/** Inline SVG icons for the AI answer (Material Symbols paths, decorative like the ones in ui/icons). */
type IconProps = { className?: string; size?: number | string };

function Svg({ className, size = "1em", d }: IconProps & { d: string }) {
  return (
    <svg width={size} height={size} viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true" focusable="false" className={className}>
      <path d={d} />
    </svg>
  );
}

/** Four-point sparkle: marks the AI answer and the "Get an answer" row. */
export function SparkleIcon(props: IconProps) {
  return (
    <Svg
      {...props}
      d="M480-80q-8 0-13.5-5.5T459-99q-14-92-58-162t-118-114q-48-29-100-44T99-438q-9-1-14-7t-5-15q0-8 5-14t14-7q92-14 162-58t114-118q29-48 44-100t21-84q1-9 7-14t13-5q8 0 14 5t7 14q14 92 58 162t118 114q48 29 100 44t84 21q9 1 14 7t5 14q0 9-5 15t-14 7q-92 14-162 58T560-283q-29 48-44 100t-21 84q-1 8-7 13.5T480-80Z"
    />
  );
}

/** Warning triangle for the safety alert. */
export function WarningIcon(props: IconProps) {
  return (
    <Svg
      {...props}
      d="m40-120 440-760 440 760H40Zm138-80h604L480-720 178-200Zm302-40q17 0 28.5-11.5T520-280q0-17-11.5-28.5T480-320q-17 0-28.5 11.5T440-280q0 17 11.5 28.5T480-240Zm-40-120h80v-200h-80v200Zm40-100Z"
    />
  );
}
