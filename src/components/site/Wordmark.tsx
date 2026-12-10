import Link from "next/link";

/** Text wordmark until a logo exists. Swap the inner text for an <svg> logo later. */
export function Wordmark({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  const color = tone === "light" ? "text-white" : "text-navy";
  return (
    <Link
      href="/"
      className={`font-display text-2xl font-bold uppercase leading-none tracking-tight ${color} ${className}`}
      aria-label="Best for Boats, home"
    >
      Best for Boats<span className="text-orange">.</span>
    </Link>
  );
}
