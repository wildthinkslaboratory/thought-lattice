import { describe, expect, it } from "vitest";

import type { ProjectMetadata } from "../../src/models/Project";

import {
  serializeProjectMetadata,
  deserializeProjectMetadata,
} from "../../src/storage/projectSerializer";

const metadata: ProjectMetadata = {
  id: "project-1",
  name: "Control System Investigation",
  description: "Investigating position error.",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-02T00:00:00.000Z",
};

describe("project metadata serialization", () => {
  it("preserves all metadata in a round trip", () => {
    expect(
      deserializeProjectMetadata(serializeProjectMetadata(metadata)),
    ).toEqual(metadata);
  });

  it("includes the schema version", () => {
    const data = JSON.parse(serializeProjectMetadata(metadata));

    expect(data.schemaVersion).toBe(1);
  });

  it("supports empty descriptions", () => {
    const project = {
      ...metadata,
      description: "",
    };

    expect(
      deserializeProjectMetadata(serializeProjectMetadata(project)),
    ).toEqual(project);
  });

  it("preserves Unicode and multiline descriptions", () => {
    const project = {
      ...metadata,
      name: "Research on Δv",
      description: "First paragraph.\n\nSecond paragraph.",
    };

    expect(
      deserializeProjectMetadata(serializeProjectMetadata(project)),
    ).toEqual(project);
  });

  it("rejects empty project IDs", () => {
    const text = serializeProjectMetadata({
      ...metadata,
      id: "",
    });

    expect(() => deserializeProjectMetadata(text)).toThrow(
      "Invalid project ID",
    );
  });

  it("rejects missing metadata fields", () => {
    expect(() =>
      deserializeProjectMetadata('{"schemaVersion":1,"id":"project-1"}'),
    ).toThrow("Invalid project name");
  });

  it("rejects unsupported schema versions", () => {
    const text = JSON.stringify({
      ...metadata,
      schemaVersion: 99,
    });

    expect(() => deserializeProjectMetadata(text)).toThrow(
      "Unsupported schema version",
    );
  });

  it("rejects malformed JSON", () => {
    expect(() => deserializeProjectMetadata("{invalid")).toThrow();
  });
});
