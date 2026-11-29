import { describe, expect, it } from "vitest";

import type { NodeId } from "../../src/models/Node";
import type { Position } from "../../src/models/Position";

import {
  serializeLayout,
  deserializeLayout,
} from "../../src/storage/layoutSerializer";

describe("layout serialization", () => {
  it("preserves positions in a round trip", () => {
    const positions = new Map<NodeId, Position>([
      ["a", { x: 0, y: 0 }],
      ["b", { x: 350, y: 150 }],
      ["c", { x: -100, y: 75 }],
    ]);

    expect(deserializeLayout(serializeLayout(positions))).toEqual(positions);
  });

  it("preserves fractional coordinates", () => {
    const positions = new Map<NodeId, Position>([
      ["a", { x: 123.456, y: -78.9 }],
    ]);

    expect(deserializeLayout(serializeLayout(positions))).toEqual(positions);
  });

  it("supports empty layouts", () => {
    const positions = new Map<NodeId, Position>();

    expect(deserializeLayout(serializeLayout(positions))).toEqual(positions);
  });

  it("preserves special node IDs", () => {
    const positions = new Map<NodeId, Position>([
      ["__proto__", { x: 1, y: 2 }],
      ["constructor", { x: 3, y: 4 }],
    ]);

    expect(deserializeLayout(serializeLayout(positions))).toEqual(positions);
  });

  it("rejects nonnumeric coordinates", () => {
    const text = JSON.stringify({
      schemaVersion: 1,
      positions: {
        a: { x: "100", y: 50 },
      },
    });

    expect(() => deserializeLayout(text)).toThrow("Invalid coordinates");
  });

  it("rejects nonfinite coordinates", () => {
    const text = '{"schemaVersion":1,"positions":{"a":{"x":1e400,"y":0}}}';

    expect(() => deserializeLayout(text)).toThrow("Invalid coordinates");
  });

  it("rejects missing coordinates", () => {
    const text = JSON.stringify({
      schemaVersion: 1,
      positions: {
        a: { x: 100 },
      },
    });

    expect(() => deserializeLayout(text)).toThrow("Invalid coordinates");
  });

  it("rejects unsupported schema versions", () => {
    expect(() =>
      deserializeLayout('{"schemaVersion":99,"positions":{}}'),
    ).toThrow("Unsupported schema version");
  });

  it("rejects missing positions", () => {
    expect(() => deserializeLayout('{"schemaVersion":1}')).toThrow(
      "Missing or invalid positions object",
    );
  });
});
