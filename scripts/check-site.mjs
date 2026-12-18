/**
 * Crawls a running copy of the site and fails on any broken internal link or asset:
 *   node scripts/check-site.mjs [origin]     (default: "homepage" in package.json, the production site)
 * Starts at "/" and follows every href/src in the HTML. Every page needs its own title, description, canonical address,
 * link preview and structured data, and must be in the sitemap. Unknown addresses must answer 404. The scripts a page
 * starts with must not contain the stories, which are downloaded only when one is opened.
 */
import { readFileSync } from "node:fs";

const { homepage } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const origin = (process.argv[2] ?? homepage)?.replace(/\/$/, "");
if (!/^https?:\/\//.test(origin ?? "")) {
  console.error("Usage: node scripts/check-site.mjs <origin>");
  process.exit(1);
}

const { stories } = JSON.parse(readFileSync(new URL("../src/content/elementStories.json", import.meta.url), "utf8"));
const CONCURRENCY = 8;
const ELEMENT_COUNT = 118;
const CATEGORY_COUNT = 10;
const seen = new Set(["/"]);
const queue = ["/"];
const problems = [];
const pages = new Map(); // path → its own title and description
let bytes = 0;

const meta = (html, name) => html.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`))?.[1];

/** What search engines and link previews read from one page. */
function checkHead(path, html) {
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const description = meta(html, "description");
  const address = new URL(path, homepage).href;
  const expected = {
    canonical: [html.match(/<link rel="canonical" href="([^"]*)"/)?.[1], address],
    "og:url": [meta(html, "og:url"), address],
    "og:title": [meta(html, "og:title"), title],
    "og:description": [meta(html, "og:description"), description],
    "og:image": [meta(html, "og:image"), new URL("/og.png", homepage).href],
    "twitter:card": [meta(html, "twitter:card"), "summary_large_image"],
  };
  if (!title || !description) problems.push(`no title or description ${path}`);
  for (const [name, [found, wanted]] of Object.entries(expected)) {
    // Next.js writes the home page's address without its final slash.
    if (found?.replace(/\/$/, "") !== wanted?.replace(/\/$/, "")) problems.push(`${name}: ${found} ${path}`);
  }
  const data = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(([, json]) => JSON.parse(json));
  if (data.length !== 1 || data[0]["@context"] !== "https://schema.org") problems.push(`structured data ${path}`);
  pages.set(path, { title, description });
}

async function visit(path) {
  const response = await fetch(origin + path, { redirect: "manual", signal: AbortSignal.timeout(30_000) });
  const body = Buffer.from(await response.arrayBuffer());
  bytes += body.length;
  if (response.status !== 200) return problems.push(`${response.status} ${path}`);
  const type = response.headers.get("content-type") ?? "";
  if (type.includes("javascript") && body.includes(stories[0].openingZh)) problems.push(`contains the stories ${path}`);
  if (!type.includes("text/html")) return;
  const html = body.toString("utf8");
  checkHead(path, html);
  for (const [, link] of html.matchAll(/\s(?:href|src)="(\/[^"#]*)"/g)) {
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

for (const field of ["title", "description"]) {
  const values = [...pages.values()].map((page) => page[field]);
  if (new Set(values).size !== values.length) problems.push(`two pages share a ${field}`);
}

const text = async (path) => (await fetch(origin + path)).text();
const listed = [...(await text("/sitemap.xml")).matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, url]) => url);
const wanted = [...pages.keys()].map((path) => new URL(path, homepage).href);
for (const url of wanted) if (!listed.includes(url)) problems.push(`not in the sitemap: ${url}`);
for (const url of listed) if (!wanted.includes(url)) problems.push(`in the sitemap, but no page links to it: ${url}`);
const robots = await text("/robots.txt");
if (!robots.includes(`Sitemap: ${homepage}/sitemap.xml`)) problems.push("robots.txt does not name the sitemap");
if (/^Disallow: *\/ *$/im.test(robots)) problems.push("robots.txt blocks the site");
const image = await fetch(`${origin}/og.png`);
if (image.headers.get("content-type") !== "image/png") problems.push(`og.png: ${image.status}`);
const notices = await fetch(`${origin}/third-party-notices.txt`);
if (!/charset=utf-8/i.test(notices.headers.get("content-type") ?? "")) problems.push("third-party-notices.txt is served without charset=utf-8");

for (const path of ["/no-such-page", "/stories/elements/0", "/stories/elements/119"]) {
  const response = await fetch(origin + path, { redirect: "manual" });
  if (response.status !== 404) problems.push(`${response.status} ${path} (expected 404)`);
  if (!(await response.text()).includes("回到首頁的元素週期表")) problems.push(`${path} does not show the site's 404 page`);
}

console.log(`${seen.size} addresses, ${pages.size} pages (${listed.length} in the sitemap), ${(bytes / 1e6).toFixed(1)} MB, ${problems.length} problems`);
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
