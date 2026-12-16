import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ELEMENTS } from "@/data/elements";
import { authorName, looksLikeMarkup, plainText } from "../scripts/commons-text.mjs";

const { images, excluded } = JSON.parse(readFileSync("data-sources/element-images.json", "utf8")) as {
  images: Record<string, Record<"src" | "author" | "license" | "captionZh" | "sourceUrl" | "file", string> & { licenseUrl: string | null }>;
  excluded: Record<string, string>;
};
const photos = Object.entries(images);

/** The deed each licence name must link to; null when there is none to link. */
function expectedLicenseUrl(license: string): RegExp | null {
  if (license === "FAL") return /^http:\/\/artlibre\.org\/licence\/lal\/en$/;
  const cc = license.match(/^CC (BY(?:-SA)?) (\d\.\d)(?: ([a-z]{2}))?$/);
  if (!cc) return null;
  const [, kind, version, country] = cc;
  return new RegExp(
    `^https?://creativecommons\\.org/licenses/${kind.toLowerCase()}/${version.replace(".", "\\.")}${country ? `/${country}/deed\\.en` : ""}/?$`,
  );
}

describe("photo records", () => {
  it("contain plain text only: no HTML, CSS or addresses", () => {
    for (const [z, photo] of photos) {
      for (const field of ["author", "license", "captionZh"] as const) {
        expect(looksLikeMarkup(photo[field]), `${z} ${field}: ${photo[field]}`).toBe(false);
        expect(photo[field], `${z} ${field}`).toBe(photo[field].trim());
        expect(photo[field], `${z} ${field}`).not.toBe("");
      }
    }
  });

  it("link to the deed of the licence they name", () => {
    for (const [z, { license, licenseUrl }] of photos) {
      const expected = expectedLicenseUrl(license);
      if (expected) expect(licenseUrl, z).toMatch(expected);
      else expect(["Public domain", "CC0", "Attribution"], `${z} ${license}`).toContain(license);
    }
  });

  it("name an author whenever the licence requires one, apart from the known gap", () => {
    const anonymous = photos.filter(([, p]) => p.author === "未具名" && p.license !== "Public domain").map(([z]) => z);
    expect(anonymous).toEqual(["64"]); // Commons names nobody for this one either; see docs/data-audit.md
  });

  it("match the files and the published data, with a reason for every element up to 100 without a photo", () => {
    expect(readdirSync("public/images/elements").sort()).toEqual(photos.map(([, p]) => p.src.split("/").pop()).sort());
    for (const el of ELEMENTS) {
      const photo = images[el.number];
      if (photo) expect(el.image, el.symbol).toMatchObject({ src: photo.src, author: photo.author, license: photo.license, licenseUrl: photo.licenseUrl });
      else expect(el.image, el.symbol).toBeNull();
      if (!photo && el.number <= 100) expect(excluded[el.number], el.symbol).toBeTruthy();
    }
  });
});

describe("text from Wikimedia Commons", () => {
  it("drops styles, hidden copies and markup", () => {
    expect(
      authorName(
        '<style data-mw-deduplicate="x">.mw-parser-output .plainlist ul{margin:0}</style><div class="plainlist">\n<ul><li><a href="#">Liquid_fluorine.jpg</a>: Prof B. G. Mueller</li>\n<li>derivative work: TCO (<a href="#"><span>talk</span></a>)</li></ul></div>',
      ),
    ).toBe("Liquid_fluorine.jpg: Prof B. G. Mueller derivative work: TCO");
    expect(authorName('Unknown author<span style="display: none;">Unknown author</span>')).toBe("未具名");
    expect(authorName('<a href="#">Dnn87</a> Contact email: Dnn87<img alt="@">yahoo.dk')).toBe("Dnn87");
    expect(authorName(undefined)).toBe("未具名");
    expect(plainText("A &amp; B&#39;s&nbsp;photo")).toBe("A & B's photo");
  });

  it("recognises what must not be shown", () => {
    for (const text of ["<b>x</b>", ".mw-parser-output ul{margin:0}", "margin: 0;", "a &amp; b", "me@example.org", "x".repeat(121)]) {
      expect(looksLikeMarkup(text), text).toBe(true);
    }
    expect(looksLikeMarkup("Alchemist-hp (www.pse-mendelejew.de)")).toBe(false);
    expect(looksLikeMarkup("de:User:Tomihahndorf")).toBe(false);
  });
});
