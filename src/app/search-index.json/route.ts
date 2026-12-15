import { buildSearchIndex } from "@/lib/search";

/** Everything the search fields can jump to, built once at build time (a static file on Vercel). */
export const dynamic = "force-static";

export function GET() {
  return Response.json(buildSearchIndex());
}
