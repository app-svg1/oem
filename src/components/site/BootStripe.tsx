/** The 4px orange line under every navy header and on top of every footer. */
export function BootStripe({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`h-1 w-full bg-orange ${className}`} />;
}
