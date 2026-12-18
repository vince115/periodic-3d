import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { NOTICES_PATH } from "@/lib/third-party-notices";

/** Rules in public/_headers, as Cloudflare reads them: a path line, then indented "Name: value" lines. */
function headerRules(): Map<string, string[]> {
  const rules = new Map<string, string[]>();
  let path = "";
  for (const line of readFileSync("public/_headers", "utf8").split("\n")) {
    if (!line.trim() || line.startsWith("#")) continue;
    if (/^\s/.test(line)) rules.get(path)!.push(line.trim());
    else rules.set((path = line.trim()), []);
  }
  return rules;
}

it("serves the notices as UTF-8, so browsers do not guess the encoding of the Chinese text", () => {
  // Cloudflare sends .txt as plain "text/plain" without a charset.
  expect(headerRules().get(NOTICES_PATH)).toContain("Content-Type: text/plain; charset=utf-8");
});
