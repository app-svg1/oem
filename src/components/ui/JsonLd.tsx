/**
 * Structured data for search engines and answer engines.
 * Renders a native <script type="application/ld+json"> (the Next.js JSON-LD guide's approach);
 * "<" is escaped so strings in the data can't close the script tag.
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
