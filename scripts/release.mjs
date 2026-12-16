/**
 * Release helpers for the static site in out/ (docs/deployment.md):
 *   node scripts/release.mjs decide  <commit> [--again]  May this commit replace the one online? Prints deploy=true|false.
 *   node scripts/release.mjs prepare <commit>            Writes out/version.json and keeps the hashed files of the version online.
 *   node scripts/release.mjs wait    <commit>            Waits until the site answers with this commit.
 * The site's address is "homepage" in package.json.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const HASHED = "_next/static/";

/** Only forward: an older or unrelated commit never replaces what is online. `again` allows the same commit. */
export function decide({ online, commit, isAncestor, again = false }) {
  if (!online) return { deploy: true, reason: "the site does not name its commit yet" };
  if (online === commit) return { deploy: again, reason: "this commit is already online" };
  if (isAncestor(online, commit)) return { deploy: true, reason: `follows ${online}` };
  return { deploy: false, reason: `${online} is online and is not an ancestor of this commit` };
}

/**
 * Hashed files that only the version online has. A new version reaches Cloudflare's locations one by one, so for a
 * while some visitors still get the old pages, which ask for these files.
 */
export function filesToKeep(online, own) {
  const has = new Set(own);
  return (online ?? []).filter(
    (file) => file.startsWith(HASHED) && !file.includes("..") && /^[\w./~-]+$/.test(file) && !has.has(file),
  );
}

async function readOnline(origin) {
  const response = await fetch(`${origin}/version.json?t=${Date.now()}`, { signal: AbortSignal.timeout(30_000) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`${origin}/version.json: HTTP ${response.status}`);
  return response.json();
}

function isAncestor(older, newer) {
  try {
    execFileSync("git", ["merge-base", "--is-ancestor", older, newer], { cwd: root, stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

async function prepare(origin, commit) {
  const out = join(root, "out");
  const own = readdirSync(join(out, HASHED), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(out.length + 1))
    .sort();
  const kept = filesToKeep((await readOnline(origin))?.files, own);
  for (const file of kept) {
    const response = await fetch(`${origin}/${file}`, { signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
    const target = join(out, file);
    if (existsSync(target)) continue;
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, Buffer.from(await response.arrayBuffer()));
  }
  // `files` names this build's own files only, so kept files are dropped again one version later.
  writeFileSync(join(out, "version.json"), `${JSON.stringify({ commit, files: own })}\n`);
  console.log(`version.json: ${commit}, ${own.length} own files, ${kept.length} kept from the version online`);
}

async function wait(origin, commit) {
  const deadline = Date.now() + 5 * 60_000;
  let hits = 0;
  while (hits < 5) {
    if (Date.now() > deadline) throw new Error(`${origin} does not answer with ${commit} after 5 minutes`);
    hits = (await readOnline(origin).catch(() => null))?.commit === commit ? hits + 1 : 0;
    await new Promise((resolve) => setTimeout(resolve, 3_000));
  }
  console.log(`${origin} answers with ${commit}`);
}

async function main([command, commit, ...flags]) {
  if (!/^[0-9a-f]{40}$/.test(commit ?? "")) throw new Error("Usage: release.mjs decide|prepare|wait <40-character commit>");
  const origin = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).homepage;
  if (command === "decide") {
    const online = (await readOnline(origin))?.commit;
    const result = decide({ online, commit, isAncestor, again: flags.includes("--again") });
    console.error(result.reason);
    console.log(`deploy=${result.deploy}`);
  } else if (command === "prepare") await prepare(origin, commit);
  else if (command === "wait") await wait(origin, commit);
  else throw new Error(`Unknown command: ${command}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv.slice(2));
