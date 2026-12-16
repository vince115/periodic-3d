import { describe, expect, it } from "vitest";
import { decide, filesToKeep } from "../scripts/release.mjs";

const history = ["a", "b", "c"];
const isAncestor = (older: string, newer: string) =>
  history.includes(older) && history.indexOf(older) < history.indexOf(newer);

describe("which commit may go online", () => {
  it("deploys a newer commit, and the first one that names itself", () => {
    expect(decide({ online: "a", commit: "c", isAncestor }).deploy).toBe(true);
    expect(decide({ online: undefined, commit: "a", isAncestor }).deploy).toBe(true);
  });

  it("never lets an older or unrelated commit replace a newer one", () => {
    expect(decide({ online: "c", commit: "a", isAncestor }).deploy).toBe(false);
    expect(decide({ online: "c", commit: "a", isAncestor, again: true }).deploy).toBe(false);
    expect(decide({ online: "unknown", commit: "c", isAncestor }).deploy).toBe(false);
  });

  it("repeats the commit that is online only when asked to", () => {
    expect(decide({ online: "b", commit: "b", isAncestor }).deploy).toBe(false);
    expect(decide({ online: "b", commit: "b", isAncestor, again: true }).deploy).toBe(true);
  });
});

describe("hashed files kept from the version online", () => {
  it("keeps only the files the new version lacks", () => {
    expect(filesToKeep(["_next/static/chunks/old.js", "_next/static/chunks/same.js"], ["_next/static/chunks/same.js"])).toEqual([
      "_next/static/chunks/old.js",
    ]);
    expect(filesToKeep(undefined, [])).toEqual([]);
  });

  it("refuses anything outside the hashed files", () => {
    expect(filesToKeep(["index.html", "_next/static/../../x.js", "_next/static/a b.js", "/etc/passwd"], [])).toEqual([]);
  });
});
