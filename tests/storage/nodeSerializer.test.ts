import { describe, expect, it } from "vitest";

import type { Node } from "../../src/models/Node";

import {
  serializeNode,
  deserializeNode,
} from "../../src/storage/nodeSerializer";

const sampleNode: Node = {
  id: "node-1",
  title: "Hypothesis A",
  summary: "Sensor noise causes position error.",
  content: "## Hypothesis\n\nSensor noise affects control.",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-02T00:00:00.000Z",
  archived: false,
};

describe("serializeNode", () => {
  it("produces YAML frontmatter", () => {
    const text = serializeNode(sampleNode);

    expect(text.startsWith("---\n")).toBe(true);
    expect(text).toContain("id: node-1");
    expect(text).toContain("title: Hypothesis A");
  });

  it("includes the Markdown content", () => {
    const text = serializeNode(sampleNode);

    expect(text.endsWith(sampleNode.content)).toBe(true);
  });
});

describe("node serialization round trip", () => {
  it("preserves all node fields", () => {
    const result = deserializeNode(serializeNode(sampleNode));

    expect(result).toEqual(sampleNode);
  });

  it("preserves empty content", () => {
    const node = {
      ...sampleNode,
      content: "",
    };

    expect(deserializeNode(serializeNode(node))).toEqual(node);
  });

  it("preserves empty titles and summaries", () => {
    const node = {
      ...sampleNode,
      title: "",
      summary: "",
    };

    expect(deserializeNode(serializeNode(node))).toEqual(node);
  });

  it("preserves leading and trailing whitespace", () => {
    const node = {
      ...sampleNode,
      content: "\n\n## Heading\n\nText  \n\n",
    };

    expect(deserializeNode(serializeNode(node))).toEqual(node);
  });

  it("preserves horizontal rules in Markdown", () => {
    const node = {
      ...sampleNode,
      content: "First section\n\n---\n\nSecond section",
    };

    expect(deserializeNode(serializeNode(node))).toEqual(node);
  });

  it("preserves special characters in metadata", () => {
    const node = {
      ...sampleNode,
      title: 'Question: Is this "true"?',
      summary: "First line\nSecond line: more information",
    };

    expect(deserializeNode(serializeNode(node))).toEqual(node);
  });

  it("preserves Unicode characters", () => {
    const node = {
      ...sampleNode,
      title: "Δv and θ",
      summary: "A mathematical relationship: α ≥ β",
      content: "The result is approximately 10 μm.",
    };

    expect(deserializeNode(serializeNode(node))).toEqual(node);
  });

  it("preserves archived nodes", () => {
    const node = {
      ...sampleNode,
      archived: true,
    };

    expect(deserializeNode(serializeNode(node))).toEqual(node);
  });

  it("accepts Windows line endings", () => {
    const node = {
      ...sampleNode,
      content: "First line\r\nSecond line",
    };

    const text = serializeNode(node).replace(/\r?\n/g, "\r\n");

    expect(deserializeNode(text)).toEqual(node);
  });
});

describe("deserializeNode validation", () => {
  it("rejects files without frontmatter", () => {
    expect(() => deserializeNode("# Just a Markdown document")).toThrow(
      "Missing YAML frontmatter",
    );
  });

  it("rejects missing metadata fields", () => {
    expect(() => deserializeNode("---\nid: node-1\n---\n\nText")).toThrow();
  });

  it("rejects invalid field types", () => {
    const text = serializeNode(sampleNode).replace(
      "archived: false",
      "archived: invalid",
    );

    expect(() => deserializeNode(text)).toThrow();
  });

  it("rejects empty IDs", () => {
    const text = serializeNode({
      ...sampleNode,
      id: "",
    });

    expect(() => deserializeNode(text)).toThrow("Node ID cannot be empty");
  });

  it("rejects malformed YAML", () => {
    expect(() => deserializeNode("---\nid: [invalid\n---\n\nText")).toThrow();
  });
});
