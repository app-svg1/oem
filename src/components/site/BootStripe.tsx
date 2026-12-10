/** The 4px orange boot stripe: under every navy header band, on top of every footer. */
export function BootStripe({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`h-xs w-full bg-accent ${className}`} />;
}
