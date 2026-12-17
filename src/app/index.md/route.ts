import { buildHomeMarkdown } from "@/lib/home-markdown";

// Built once at deploy time, like the home page itself.
export const dynamic = "force-static";

export function GET() {
  return new Response(buildHomeMarkdown(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Vary": "Accept",
    },
  });
}
