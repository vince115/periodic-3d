import { expect, it } from "vitest";
import { ELEMENTS } from "@/data/elements";
import { NOTICES_PATH, thirdPartyNotices } from "@/lib/third-party-notices";

const text = thirdPartyNotices();

it("carries the licence of every library and font that reaches the browser", () => {
  for (const name of ["react", "react-dom", "scheduler", "next", "three", "@react-three/fiber", "zustand", "lucide-react", "tailwindcss"]) {
    expect(text, name).toMatch(new RegExp(`^${name} \\d+\\.\\d+\\.\\d+（(MIT|ISC)）$`, "m"));
  }
  expect(text.match(/SIL OPEN FONT LICENSE Version 1\.1/g)).toHaveLength(1);
  expect(text).not.toMatch(/^(sharp|vitest|eslint|@types\/)/m);
});

it("credits every photo, and links the notice that the plutonium photo requires", () => {
  for (const { image } of ELEMENTS) if (image) expect(text).toContain(image.sourceUrl);
  expect(text).toContain("provided that this Notice and any statement of authorship are reproduced on all copies");
  expect(ELEMENTS[93].image?.licenseUrl).toBe(NOTICES_PATH);
});

it("names the open government data source in the required form", () => {
  expect(text).toContain("此開放資料依政府資料開放授權條款 (Open Government Data License) 進行公眾釋出");
});
