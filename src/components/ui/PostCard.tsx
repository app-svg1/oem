import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { FieldStudy } from "@/lib/types";
import { Badge } from "./Badge";
import { cx } from "./cx";
import { Photo } from "./Photo";

export type PostCardProps = {
  post: FieldStudy;
  /** "md" (default): photo on top. "lg": featured, photo left and text right on wide screens. */
  size?: "md" | "lg";
  /**
   * Department display name for the meta line. Pass it from getDepartment();
   * falls back to the slug in words (it's shown in caps either way).
   */
  departmentName?: string;
  /** Heading level for the headline. Default "h3". */
  as?: "h2" | "h3";
  className?: string;
};

/** "batteries-and-power" → "Batteries & Power" (fallback when no name is passed). */
function slugToWords(slug: string): string {
  return slug
    .replace(/-and-/g, " & ")
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * Field Study card: photo (or placeholder) on top, TESTED or TIP badge,
 * headline in display caps, meta line "department · N min read".
 */
export function PostCard({ post, size = "md", departmentName, as: Heading = "h3", className }: PostCardProps) {
  const lg = size === "lg";
  const dept = departmentName ?? slugToWords(post.department);
  return (
    <article className={cx("group relative", className)}>
      <div className={cx("flex flex-col", lg && "md:grid md:grid-cols-12 md:items-center md:gap-10")}>
        <div className={cx(lg && "md:col-span-7")}>
          <Photo
            src={post.hero}
            alt={post.heroAlt ?? ""}
            shot={post.heroShot ?? post.title}
            aspect={lg ? "3/2" : "4/3"}
            sizes={lg ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"}
          />
        </div>
        <div className={cx("pt-5", lg && "md:col-span-5 md:pt-0")}>
          <div className="flex items-center gap-3">
            <Badge tone={post.type === "tested" ? "tested" : "tip"} />
            <time dateTime={post.date} className="nums label text-muted">
              {formatDate(post.date)}
            </time>
          </div>
          <Heading
            className={cx(
              "mt-4 font-display font-bold uppercase leading-[0.95] tracking-[-0.005em] text-navy text-balance",
              lg ? "text-[2.125rem] md:text-[2.75rem] lg:text-[3.5rem]" : "text-[1.75rem] md:text-[1.875rem]",
            )}
          >
            <Link
              href={`/field-studies/${post.slug}`}
              className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size,color] duration-300 group-hover:bg-[length:100%_2px] group-hover:text-orange-text after:absolute after:inset-0 after:content-['']"
            >
              {post.title}
            </Link>
          </Heading>
          {lg && post.shortAnswer && (
            <p className="mt-4 line-clamp-4 text-lg leading-relaxed text-muted text-pretty">{post.shortAnswer}</p>
          )}
          <p className="nums label mt-4 text-muted">
            {dept}
            <span aria-hidden="true" className="mx-2 text-orange-text">
              ·
            </span>
            {post.readTime} min read
          </p>
        </div>
      </div>
    </article>
  );
}
