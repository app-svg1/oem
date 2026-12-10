import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Photo, PhotoPair, Prose } from "@/components/ui";

/*
 * Components a Field Study (.mdx in content/field-studies) can use. next-mdx-remote blocks
 * JavaScript expressions in MDX, so every prop is a plain string:
 *
 *   <Note title="Before you book">Markdown, lists…</Note>
 *   <Figure shot="Planned photo" src="/photos/field-studies/x.jpg" alt="…" caption="…" />
 *   <Compare leftLabel="Day 1" leftShot="…" rightLabel="Day 180" rightShot="…" caption="…" />
 *
 * Leave src out (or point it at a file that will exist later) and a placeholder naming the
 * planned shot shows instead. Ordinary Markdown (## headings, lists, links, **bold**) is
 * styled by <Prose>.
 */

function MdxLink({ href = "", children, ...rest }: ComponentPropsWithoutRef<"a">) {
  if (href.startsWith("/") && !href.startsWith("//")) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }
  const external = /^https?:\/\//.test(href);
  return (
    <a href={href} {...rest} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}

/** Callout box: fog card with an orange rule at left and a label-caps title. */
function Note({ title, children }: { title?: string; children?: ReactNode }) {
  return (
    // Inline margins: the article's .bfb-prose spacing rule would override utility classes.
    <aside
      style={{ marginTop: "var(--spacing-lg)", marginBottom: "var(--spacing-sm)" }}
      className="border-l-4 border-accent bg-fog px-lg py-lg sm:px-xl"
    >
      {title && <p className="font-label text-label-caps uppercase text-ink">{title}</p>}
      <div className="mt-md text-body-md sm:text-body-lg [&>*+*]:mt-md [&_li+li]:mt-xs">{children}</div>
    </aside>
  );
}

/** One photo with a hairline caption. Without src it shows the placeholder for the planned shot. */
function Figure({ src, alt, shot, caption }: { src?: string; alt?: string; shot?: string; caption?: string }) {
  const label = alt ?? shot ?? caption ?? "Field Study photo";
  return (
    <figure>
      <Photo src={src || null} alt={label} shot={shot ?? label} aspect="16/10" sizes="(min-width: 800px) 720px, 100vw" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

type CompareProps = {
  leftLabel: string;
  rightLabel: string;
  leftShot?: string;
  rightShot?: string;
  leftSrc?: string;
  rightSrc?: string;
  leftAlt?: string;
  rightAlt?: string;
  caption?: string;
};

/** The DAY 1 / DAY 180 side-by-side figure from the post export. */
function Compare(p: CompareProps) {
  return (
    <PhotoPair
      left={{ src: p.leftSrc || null, label: p.leftLabel, alt: p.leftAlt ?? p.leftLabel, shot: p.leftShot ?? p.leftLabel }}
      right={{ src: p.rightSrc || null, label: p.rightLabel, alt: p.rightAlt ?? p.rightLabel, shot: p.rightShot ?? p.rightLabel }}
      caption={p.caption}
    />
  );
}

const components = {
  a: MdxLink,
  // Posts start under the page's h1, so a stray "# Heading" becomes an h2.
  h1: (props: ComponentPropsWithoutRef<"h2">) => <h2 {...props} />,
  Note,
  Figure,
  Compare,
};

/** Renders a Field Study body (MDX, front matter already removed) in the article typography. */
export function FieldStudyBody({ source }: { source: string }) {
  return (
    <Prose>
      <MDXRemote source={source} components={components} />
    </Prose>
  );
}
