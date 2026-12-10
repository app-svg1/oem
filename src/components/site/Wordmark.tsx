import Link from "next/link";

/** "Best for Boats" in the headline face, as in the Stitch nav and footer. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`shrink-0 font-headline text-headline-md tracking-tight text-ink ${className}`}>
      Best for Boats
    </Link>
  );
}
