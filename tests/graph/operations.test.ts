import { describe, it, expect } from "vitest";

import type { Node } from "../../src/models/Node";
import type { Edge } from "../../src/models/Edge";

import {
  createGraph,
  addNode,
  getNode,
  updateNode,
  removeNode,
  archiveNode,
  restoreNode,
  addEdge,
  getEdge,
  updateEdge,
  removeEdge,
  getIncomingEdges,
  getOutgoingEdges,
  getIncidentEdges,
  getPredecessors,
  getSuccessors,
  getNeighbors,
} from "../../src/graph/operations";

// Test fixtures

function makeNode(id: string): Node {
  return {
    id,
    title: `Node ${id}`,
    summary: `Summary of ${id}`,
    content: `# Node ${id}`,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    archived: false,
  };
}

function makeEdge(id: string, source: string, target: string): Edge {
  return {
    id,
    source,
    target,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

function makeTestGraph() {
  let graph = createGraph();

  graph = addNode(graph, makeNode("a"));
  graph = addNode(graph, makeNode("b"));
  graph = addNode(graph, makeNode("c"));
  graph = addNode(graph, makeNode("d"));

  graph = addEdge(graph, makeEdge("e1", "a", "b"));
  graph = addEdge(graph, makeEdge("e2", "a", "c"));
  graph = addEdge(graph, makeEdge("e3", "b", "c"));
  graph = addEdge(graph, makeEdge("e4", "c", "a"));

  return graph;
}

// Graph creation

describe("createGraph", () => {
  it("creates an empty graph", () => {
    const graph = createGraph();

    expect(graph.nodes.size).toBe(0);
    expect(graph.edges.size).toBe(0);
  });

  it("creates independent graphs", () => {
    const first = createGraph();
    const second = createGraph();

    expect(first.nodes).not.toBe(second.nodes);
    expect(first.edges).not.toBe(second.edges);
  });
});

// Node operations

describe("addNode", () => {
  it("adds a node to the graph", () => {
    const node = makeNode("a");
    const graph = addNode(createGraph(), node);

    expect(graph.nodes.size).toBe(1);
    expect(graph.nodes.get("a")).toEqual(node);
  });

  it("rejects duplicate node IDs", () => {
    const graph = addNode(createGraph(), makeNode("a"));

    expect(() => addNode(graph, makeNode("a"))).toThrow();
  });

  it("does not modify the original graph", () => {
    const original = createGraph();
    const updated = addNode(original, makeNode("a"));

    expect(original.nodes.size).toBe(0);
    expect(updated.nodes.size).toBe(1);
    expect(updated).not.toBe(original);
  });
});

describe("getNode", () => {
  it("retrieves an existing node", () => {
    const graph = makeTestGraph();

    expect(getNode(graph, "a")).toEqual(makeNode("a"));
  });

  it("returns undefined for a nonexistent node", () => {
    expect(getNode(createGraph(), "missing")).toBeUndefined();
  });
});

describe("updateNode", () => {
  it("updates the specified properties", () => {
    const graph = makeTestGraph();

    const updated = updateNode(graph, "a", {
      title: "New title",
      content: "New content",
    });

    expect(getNode(updated, "a")).toMatchObject({
      title: "New title",
      content: "New content",
      summary: "Summary of a",
    });
  });

  it("updates the modification timestamp", () => {
    const graph = makeTestGraph();

    const updated = updateNode(graph, "a", {
      title: "New title",
    });

    const oldNode = getNode(graph, "a")!;
    const newNode = getNode(updated, "a")!;

    expect(Date.parse(newNode.updatedAt)).toBeGreaterThan(
      Date.parse(oldNode.updatedAt),
    );

    expect(newNode.createdAt).toBe(oldNode.createdAt);
  });

  it("does not modify the original node", () => {
    const graph = makeTestGraph();

    const updated = updateNode(graph, "a", {
      title: "New title",
    });

    expect(getNode(graph, "a")?.title).toBe("Node a");
    expect(getNode(updated, "a")?.title).toBe("New title");
  });

  it("rejects updates to nonexistent nodes", () => {
    expect(() =>
      updateNode(createGraph(), "missing", {
        title: "New title",
      }),
    ).toThrow();
  });
});

describe("removeNode", () => {
  it("removes the specified node", () => {
    const graph = removeNode(makeTestGraph(), "a");

    expect(graph.nodes.has("a")).toBe(false);
    expect(graph.nodes.size).toBe(3);
  });

  it("removes all incident edges", () => {
    const graph = removeNode(makeTestGraph(), "a");

    expect(graph.edges.has("e1")).toBe(false);
    expect(graph.edges.has("e2")).toBe(false);
    expect(graph.edges.has("e4")).toBe(false);
  });

  it("preserves unrelated edges", () => {
    const graph = removeNode(makeTestGraph(), "a");

    expect(graph.edges.has("e3")).toBe(true);
    expect(graph.edges.size).toBe(1);
  });

  it("removes an isolated node without affecting edges", () => {
    const graph = removeNode(makeTestGraph(), "d");

    expect(graph.nodes.has("d")).toBe(false);
    expect(graph.edges.size).toBe(4);
  });

  it("does not modify the original graph", () => {
    const original = makeTestGraph();
    const updated = removeNode(original, "a");

    expect(original.nodes.size).toBe(4);
    expect(original.edges.size).toBe(4);

    expect(updated.nodes.size).toBe(3);
    expect(updated.edges.size).toBe(1);
  });

  it("rejects removal of nonexistent nodes", () => {
    expect(() => removeNode(createGraph(), "missing")).toThrow();
  });
});

// Archiving

describe("archiveNode and restoreNode", () => {
  it("archives a node", () => {
    const graph = archiveNode(makeTestGraph(), "a");

    expect(getNode(graph, "a")?.archived).toBe(true);
  });

  it("preserves all edges when archiving a node", () => {
    const original = makeTestGraph();
    const archived = archiveNode(original, "a");

    expect(archived.edges).toEqual(original.edges);
    expect(archived.nodes.size).toBe(original.nodes.size);
  });

  it("restores an archived node", () => {
    const archived = archiveNode(makeTestGraph(), "a");
    const restored = restoreNode(archived, "a");

    expect(getNode(restored, "a")?.archived).toBe(false);
  });

  it("does not modify the original node", () => {
    const original = makeTestGraph();
    const archived = archiveNode(original, "a");

    expect(getNode(original, "a")?.archived).toBe(false);
    expect(getNode(archived, "a")?.archived).toBe(true);
  });
});

// Edge operations

describe("addEdge", () => {
  it("adds an edge between existing nodes", () => {
    const edge = makeEdge("e5", "a", "d");
    const graph = addEdge(makeTestGraph(), edge);

    expect(graph.edges.size).toBe(5);
    expect(getEdge(graph, "e5")).toEqual(edge);
  });

  it("rejects duplicate edge IDs", () => {
    const graph = makeTestGraph();

    expect(() => addEdge(graph, makeEdge("e1", "a", "d"))).toThrow();
  });

  it("rejects a nonexistent source node", () => {
    const graph = makeTestGraph();

    expect(() => addEdge(graph, makeEdge("e5", "missing", "a"))).toThrow();
  });

  it("rejects a nonexistent target node", () => {
    const graph = makeTestGraph();

    expect(() => addEdge(graph, makeEdge("e5", "a", "missing"))).toThrow();
  });

  it("rejects self-loops", () => {
    const graph = makeTestGraph();

    expect(() => addEdge(graph, makeEdge("e5", "a", "a"))).toThrow();
  });

  it("allows multiple edges between the same nodes", () => {
    const graph = addEdge(makeTestGraph(), makeEdge("e5", "a", "b"));

    expect(graph.edges.size).toBe(5);
    expect(getEdge(graph, "e1")).toBeDefined();
    expect(getEdge(graph, "e5")).toBeDefined();
  });

  it("allows cycles", () => {
    let graph = createGraph();

    graph = addNode(graph, makeNode("a"));
    graph = addNode(graph, makeNode("b"));

    graph = addEdge(graph, makeEdge("e1", "a", "b"));
    graph = addEdge(graph, makeEdge("e2", "b", "a"));

    expect(graph.edges.size).toBe(2);
  });

  it("does not modify the original graph", () => {
    const original = makeTestGraph();

    const updated = addEdge(original, makeEdge("e5", "a", "d"));

    expect(original.edges.size).toBe(4);
    expect(updated.edges.size).toBe(5);
  });
});

describe("getEdge", () => {
  it("retrieves an existing edge", () => {
    expect(getEdge(makeTestGraph(), "e1")).toEqual(makeEdge("e1", "a", "b"));
  });

  it("returns undefined for a nonexistent edge", () => {
    expect(getEdge(createGraph(), "missing")).toBeUndefined();
  });
});

describe("updateEdge", () => {
  it("updates edge metadata", () => {
    const graph = updateEdge(makeTestGraph(), "e1", {
      label: "supports",
      annotation: "Supporting evidence",
    });

    expect(getEdge(graph, "e1")).toMatchObject({
      source: "a",
      target: "b",
      label: "supports",
      annotation: "Supporting evidence",
    });
  });

  it("allows changing an endpoint", () => {
    const graph = updateEdge(makeTestGraph(), "e1", {
      target: "d",
    });

    expect(getEdge(graph, "e1")?.target).toBe("d");
  });

  it("rejects invalid endpoints", () => {
    const graph = makeTestGraph();

    expect(() => updateEdge(graph, "e1", { target: "missing" })).toThrow();

    expect(() => updateEdge(graph, "e1", { source: "missing" })).toThrow();
  });

  it("rejects updates that create self-loops", () => {
    expect(() => updateEdge(makeTestGraph(), "e1", { target: "a" })).toThrow();
  });

  it("rejects updates to nonexistent edges", () => {
    expect(() =>
      updateEdge(makeTestGraph(), "missing", {
        label: "supports",
      }),
    ).toThrow();
  });

  it("does not modify the original edge", () => {
    const original = makeTestGraph();

    const updated = updateEdge(original, "e1", {
      label: "supports",
    });

    expect(getEdge(original, "e1")?.label).toBeUndefined();
    expect(getEdge(updated, "e1")?.label).toBe("supports");
  });
});

describe("removeEdge", () => {
  it("removes the specified edge", () => {
    const graph = removeEdge(makeTestGraph(), "e1");

    expect(graph.edges.has("e1")).toBe(false);
    expect(graph.edges.size).toBe(3);
  });

  it("does not remove endpoint nodes", () => {
    const graph = removeEdge(makeTestGraph(), "e1");

    expect(graph.nodes.has("a")).toBe(true);
    expect(graph.nodes.has("b")).toBe(true);
    expect(graph.nodes.size).toBe(4);
  });

  it("rejects removal of nonexistent edges", () => {
    expect(() => removeEdge(makeTestGraph(), "missing")).toThrow();
  });

  it("does not modify the original graph", () => {
    const original = makeTestGraph();
    const updated = removeEdge(original, "e1");

    expect(original.edges.size).toBe(4);
    expect(updated.edges.size).toBe(3);
  });
});

// Graph queries

describe("graph queries", () => {
  it("retrieves incoming edges", () => {
    const edges = getIncomingEdges(makeTestGraph(), "a");

    expect(edges.map((edge) => edge.id).sort()).toEqual(["e4"]);
  });

  it("retrieves outgoing edges", () => {
    const edges = getOutgoingEdges(makeTestGraph(), "a");

    expect(edges.map((edge) => edge.id).sort()).toEqual(["e1", "e2"]);
  });

  it("retrieves all incident edges", () => {
    const edges = getIncidentEdges(makeTestGraph(), "a");

    expect(edges.map((edge) => edge.id).sort()).toEqual(["e1", "e2", "e4"]);
  });

  it("retrieves predecessors", () => {
    expect(getPredecessors(makeTestGraph(), "a").sort()).toEqual(["c"]);
  });

  it("retrieves successors", () => {
    expect(getSuccessors(makeTestGraph(), "a").sort()).toEqual(["b", "c"]);
  });

  it("retrieves unique neighbors", () => {
    expect(getNeighbors(makeTestGraph(), "a").sort()).toEqual(["b", "c"]);
  });

  it("deduplicates successors when parallel edges exist", () => {
    const graph = addEdge(makeTestGraph(), makeEdge("e5", "a", "b"));

    expect(getSuccessors(graph, "a").sort()).toEqual(["b", "c"]);
  });

  it("deduplicates predecessors when parallel edges exist", () => {
    const graph = addEdge(makeTestGraph(), makeEdge("e5", "c", "a"));

    expect(getPredecessors(graph, "a")).toEqual(["c"]);
  });

  it("returns empty results for isolated nodes", () => {
    const graph = makeTestGraph();

    expect(getIncomingEdges(graph, "d")).toEqual([]);
    expect(getOutgoingEdges(graph, "d")).toEqual([]);
    expect(getIncidentEdges(graph, "d")).toEqual([]);
    expect(getPredecessors(graph, "d")).toEqual([]);
    expect(getSuccessors(graph, "d")).toEqual([]);
    expect(getNeighbors(graph, "d")).toEqual([]);
  });

  it("returns empty results for nonexistent nodes", () => {
    const graph = makeTestGraph();

    expect(getNeighbors(graph, "missing")).toEqual([]);
  });
});
