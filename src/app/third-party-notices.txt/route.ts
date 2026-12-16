import { thirdPartyNotices } from "@/lib/third-party-notices";

export const dynamic = "force-static";

export function GET() {
  return new Response(thirdPartyNotices(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
