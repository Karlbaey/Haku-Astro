import siteConfig from "../config";
import { buildRobotsTxt } from "../lib/feed";

export function GET() {
  return new Response(
    buildRobotsTxt({
      siteUrl: siteConfig.siteUrl,
      disallowPaths: ["/~partytown/"],
    }),
    {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    },
  );
}
