import { describe, it, expect } from "vitest";

import { compareSnapshots } from "../../src/storage/snapshot";

import type { FileSnapshot } from "../../src/models/FileSnapshot";

describe("compareSnapshots", () => {
  const original: FileSnapshot = new Map([
    ["project.json", { size: 100, hash: "aaa" }],
    ["graph.json", { size: 200, hash: "bbb" }],
    ["nodes/a.md", { size: 300, hash: "ccc" }],
  ]);

  it("detects no changes", () => {
    expect(compareSnapshots(original, new Map(original))).toEqual([]);
  });

  it("detects modified files", () => {
    const current = new Map(original);

    current.set("nodes/a.md", {
      size: 300,
      hash: "different",
    });

    expect(compareSnapshots(original, current)).toEqual([
      {
        path: "nodes/a.md",
        type: "modified",
      },
    ]);
  });

  it("detects removed files", () => {
    const current = new Map(original);

    current.delete("nodes/a.md");

    expect(compareSnapshots(original, current)).toEqual([
      {
        path: "nodes/a.md",
        type: "removed",
      },
    ]);
  });

  it("detects added files", () => {
    const current = new Map(original);

    current.set("nodes/b.md", {
      size: 100,
      hash: "ddd",
    });

    expect(compareSnapshots(original, current)).toEqual([
      {
        path: "nodes/b.md",
        type: "added",
      },
    ]);
  });

  it("detects multiple simultaneous changes", () => {
    const current = new Map(original);

    current.delete("nodes/a.md");

    current.set("graph.json", {
      size: 250,
      hash: "eee",
    });

    current.set("nodes/b.md", {
      size: 100,
      hash: "ddd",
    });

    expect(compareSnapshots(original, current)).toHaveLength(3);
  });

  it("does not depend on map iteration order", () => {
    const current = new Map(Array.from(original).reverse());

    expect(compareSnapshots(original, current)).toEqual([]);
  });
});
