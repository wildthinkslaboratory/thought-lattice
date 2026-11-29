import { describe, expect, it } from "vitest";

import { createSampleGraph } from "../../src/data/sampleGraph";

import {
  serializeGraph,
  deserializeGraph,
} from "../../src/storage/graphSerializer";

describe("graph serialization", () => {
  it("preserves the graph in a round trip", () => {
    const graph = createSampleGraph();

    const restored = deserializeGraph(
      serializeGraph(graph),
      graph.nodes.values(),
    );

    expect(restored).toEqual(graph);
  });

  it("does not duplicate node data", () => {
    const graph = createSampleGraph();
    const data = JSON.parse(serializeGraph(graph));

    expect(data.schemaVersion).toBe(1);
    expect(data.edges).toHaveLength(graph.edges.size);
    expect(data).not.toHaveProperty("nodes");
  });

  it("preserves edge annotations", () => {
    const graph = createSampleGraph();
    const edges = new Map(graph.edges);

    const edge = Array.from(edges.values())[0];

    edges.set(edge.id, {
      ...edge,
      annotation: "## Reasoning\n\nSupporting evidence.",
    });

    const modifiedGraph = {
      ...graph,
      edges,
    };

    const restored = deserializeGraph(
      serializeGraph(modifiedGraph),
      graph.nodes.values(),
    );

    expect(restored).toEqual(modifiedGraph);
  });

  it("supports empty graphs", () => {
    const graph = {
      nodes: new Map(),
      edges: new Map(),
    };

    expect(deserializeGraph(serializeGraph(graph), [])).toEqual(graph);
  });

  it("rejects missing endpoint nodes", () => {
    const graph = createSampleGraph();

    expect(() => deserializeGraph(serializeGraph(graph), [])).toThrow(
      "Missing source node",
    );
  });

  it("rejects duplicate node IDs", () => {
    const graph = createSampleGraph();
    const nodes = Array.from(graph.nodes.values());

    expect(() =>
      deserializeGraph(serializeGraph(graph), [...nodes, nodes[0]]),
    ).toThrow("Duplicate node ID");
  });

  it("rejects duplicate edge IDs", () => {
    const graph = createSampleGraph();
    const data = JSON.parse(serializeGraph(graph));

    data.edges.push(data.edges[0]);

    expect(() =>
      deserializeGraph(JSON.stringify(data), graph.nodes.values()),
    ).toThrow("Duplicate edge ID");
  });

  it("rejects self-loops", () => {
    const graph = createSampleGraph();
    const data = JSON.parse(serializeGraph(graph));

    data.edges[0].target = data.edges[0].source;

    expect(() =>
      deserializeGraph(JSON.stringify(data), graph.nodes.values()),
    ).toThrow("Self-loop");
  });

  it("rejects invalid edge labels", () => {
    const graph = createSampleGraph();
    const data = JSON.parse(serializeGraph(graph));

    data.edges[0].label = 123;

    expect(() =>
      deserializeGraph(JSON.stringify(data), graph.nodes.values()),
    ).toThrow("Invalid edge label");
  });

  it("rejects unsupported schema versions", () => {
    expect(() =>
      deserializeGraph('{"schemaVersion":99,"edges":[]}', []),
    ).toThrow("Unsupported schema version");
  });

  it("rejects missing edges arrays", () => {
    expect(() => deserializeGraph('{"schemaVersion":1}', [])).toThrow(
      "Missing or invalid edges array",
    );
  });

  it("rejects malformed JSON", () => {
    expect(() => deserializeGraph("{invalid JSON", [])).toThrow();
  });
});
