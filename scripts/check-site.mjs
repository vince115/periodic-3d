/**
 * Crawls a running copy of the site and fails on any broken internal link or asset:
 *   node scripts/check-site.mjs [origin]     (default: "homepage" in package.json, the production site)
 * Starts at "/" and follows every href/src in the HTML; also checks that unknown addresses answer 404.
 */
import { readFileSync } from "node:fs";

const { homepage } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const origin = (process.argv[2] ?? homepage)?.replace(/\/$/, "");
if (!/^https?:\/\//.test(origin ?? "")) {
  console.error("Usage: node scripts/check-site.mjs <origin>");
  process.exit(1);
}

const CONCURRENCY = 8;
const ELEMENT_COUNT = 118;
const CATEGORY_COUNT = 10;
const seen = new Set(["/"]);
const queue = ["/"];
const problems = [];
let bytes = 0;

async function visit(path) {
  const response = await fetch(origin + path, { redirect: "manual", signal: AbortSignal.timeout(30_000) });
  const body = Buffer.from(await response.arrayBuffer());
  bytes += body.length;
  if (response.status !== 200) return problems.push(`${response.status} ${path}`);
  if (!response.headers.get("content-type")?.includes("text/html")) return;
  for (const [, link] of body.toString("utf8").matchAll(/\s(?:href|src)="(\/[^"#]*)"/g)) {
    const next = link.replaceAll("&amp;", "&");
    if (next.startsWith("//") || seen.has(next)) continue;
    seen.add(next);
    queue.push(next);
  }
}

while (queue.length > 0) {
  await Promise.all(
    queue.splice(0, CONCURRENCY).map((path) =>
      visit(path).catch((error) => problems.push(`${error.name}: ${error.message} ${path}`)),
    ),
  );
}

const count = (prefix) => [...seen].filter((path) => path.startsWith(prefix)).length;
if (count("/stories/elements/") !== ELEMENT_COUNT) problems.push(`element pages: ${count("/stories/elements/")}`);
if (count("/stories/categories/") !== CATEGORY_COUNT) problems.push(`category pages: ${count("/stories/categories/")}`);

for (const path of ["/no-such-page", "/stories/elements/0", "/stories/elements/119"]) {
  const { status } = await fetch(origin + path, { redirect: "manual" });
  if (status !== 404) problems.push(`${status} ${path} (expected 404)`);
}

console.log(`${seen.size} addresses, ${(bytes / 1e6).toFixed(1)} MB, ${problems.length} problems`);
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
