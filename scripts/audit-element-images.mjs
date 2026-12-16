#!/usr/bin/env node
/**
 * Compares the recorded author and licence of every element photo with Wikimedia Commons today:
 *   node scripts/audit-element-images.mjs
 * Reads only. Commons can correct a licence or delete a file after data-sources/element-images.json was written.
 */
import { readFileSync } from "node:fs";
import { authorName, plainText } from "./commons-text.mjs";

const readJson = (path) => JSON.parse(readFileSync(new URL(`../data-sources/${path}`, import.meta.url), "utf8"));
const { images } = readJson("element-images.json");
const { credits, licenseUrls } = readJson("element-image-curation.json");
const photos = Object.entries(images);
const problems = [];

for (let i = 0; i < photos.length; i += 40) {
  const batch = new Map(photos.slice(i, i + 40).map(([z, photo]) => [`File:${photo.file}`, { z, ...photo }]));
  const query = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    prop: "imageinfo",
    iiprop: "extmetadata",
    iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl|Restrictions",
    titles: [...batch.keys()].join("|"),
  });
  const response = await fetch(`https://commons.wikimedia.org/w/api.php?${query}`, {
    headers: { "User-Agent": "periodic-3d-build/0.1 (educational periodic table; offline build script)" },
  });
  if (!response.ok) throw new Error(`Commons answered ${response.status}`);
  for (const page of (await response.json()).query.pages) {
    const photo = batch.get(page.title);
    batch.delete(page.title);
    const now = page.imageinfo?.[0]?.extmetadata;
    if (!now) {
      problems.push(`${photo?.z ?? "?"} ${page.title}: no longer on Commons`);
      continue;
    }
    const compare = {
      author: [photo.author, credits[photo.z] ?? authorName(now.Artist?.value)],
      license: [photo.license, plainText(now.LicenseShortName?.value)],
      licenseUrl: [photo.licenseUrl, licenseUrls[photo.z] ?? (plainText(now.LicenseUrl?.value) || null)],
      restrictions: ["", plainText(now.Restrictions?.value)],
    };
    for (const [field, [recorded, current]] of Object.entries(compare)) {
      if (recorded !== current) problems.push(`${photo.z} ${field}: ${recorded} → ${current}`);
    }
  }
  for (const { z, file } of batch.values()) problems.push(`${z} ${file}: not in the answer`);
}

console.log(`${photos.length} photos, ${problems.length} differences`);
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
