import { describe, it, expect } from "vitest";

import type { Project } from "../../src/models/Project";

import { createNode, createProjectMetadata } from "../../src/models/factories";

import {
  addNode,
  updateNode,
  removeNode,
  updateEdge,
} from "../../src/graph/operations";

import { createSampleGraph } from "../../src/data/sampleGraph";
import { createSamplePositions } from "../../src/data/samplePositions";

import {
  compareProjects,
  hasProjectChanges,
} from "../../src/storage/projectChanges";

function makeProject(): Project {
  return {
    metadata: createProjectMetadata("Test Project"),
    graph: createSampleGraph(),
    positions: createSamplePositions(),
  };
}

describe("compareProjects", () => {
  it("detects no changes", () => {
    const project = makeProject();

    expect(hasProjectChanges(compareProjects(project, project))).toBe(false);
  });

  it("detects equivalent objects", () => {
    const original = makeProject();

    const copy: Project = {
      metadata: { ...original.metadata },

      graph: {
        nodes: new Map(
          Array.from(
            original.graph.nodes,
            ([id, node]) => [id, { ...node }] as const,
          ),
        ),

        edges: new Map(
          Array.from(
            original.graph.edges,
            ([id, edge]) => [id, { ...edge }] as const,
          ),
        ),
      },

      positions: new Map(
        Array.from(
          original.positions,
          ([id, position]) => [id, { ...position }] as const,
        ),
      ),
    };

    expect(hasProjectChanges(compareProjects(original, copy))).toBe(false);
  });

  it("detects an added node", () => {
    const original = makeProject();
    const node = createNode("New Node");

    const modified: Project = {
      ...original,
      graph: addNode(original.graph, node),
    };

    const changes = compareProjects(original, modified);

    expect(changes.addedNodes).toEqual([node.id]);
    expect(changes.modifiedNodes).toEqual([]);
    expect(changes.removedNodes).toEqual([]);
    expect(changes.graphChanged).toBe(false);
  });

  it("detects a modified node", () => {
    const original = makeProject();

    const modified: Project = {
      ...original,
      graph: updateNode(original.graph, "observation-1", {
        content: "Modified content",
      }),
    };

    const changes = compareProjects(original, modified);

    expect(changes.modifiedNodes).toEqual(["observation-1"]);

    expect(changes.graphChanged).toBe(false);
    expect(changes.layoutChanged).toBe(false);
  });

  it("detects a removed node and its incident edges", () => {
    const original = makeProject();

    const modified: Project = {
      ...original,
      graph: removeNode(original.graph, "hypothesis-a"),
    };

    const changes = compareProjects(original, modified);

    expect(changes.removedNodes).toEqual(["hypothesis-a"]);

    expect(changes.graphChanged).toBe(true);
  });

  it("detects a modified edge", () => {
    const original = makeProject();

    const modified: Project = {
      ...original,
      graph: updateEdge(original.graph, "edge-1", {
        label: "New relationship",
      }),
    };

    const changes = compareProjects(original, modified);

    expect(changes.graphChanged).toBe(true);
    expect(changes.modifiedNodes).toEqual([]);
  });

  it("detects a moved node", () => {
    const original = makeProject();

    const positions = new Map(original.positions);

    positions.set("observation-1", {
      x: 500,
      y: 300,
    });

    const modified: Project = {
      ...original,
      positions,
    };

    const changes = compareProjects(original, modified);

    expect(changes.layoutChanged).toBe(true);
    expect(changes.graphChanged).toBe(false);
    expect(changes.modifiedNodes).toEqual([]);
  });

  it("detects changed metadata", () => {
    const original = makeProject();

    const modified: Project = {
      ...original,
      metadata: {
        ...original.metadata,
        name: "Renamed Project",
      },
    };

    const changes = compareProjects(original, modified);

    expect(changes.metadataChanged).toBe(true);
  });
});
