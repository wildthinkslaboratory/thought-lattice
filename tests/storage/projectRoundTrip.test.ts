import { describe, expect, it } from "vitest";

import type { Project } from "../../src/models/Project";

import { createSampleGraph } from "../../src/data/sampleGraph";
import { createSamplePositions } from "../../src/data/samplePositions";

import {
  serializeNode,
  deserializeNode,
} from "../../src/storage/nodeSerializer";

import {
  serializeGraph,
  deserializeGraph,
} from "../../src/storage/graphSerializer";

import {
  serializeLayout,
  deserializeLayout,
} from "../../src/storage/layoutSerializer";

import {
  serializeProjectMetadata,
  deserializeProjectMetadata,
} from "../../src/storage/projectSerializer";

describe("complete project serialization", () => {
  it("preserves an entire project", () => {
    const project: Project = {
      metadata: {
        id: "project-1",
        name: "Sample Project",
        description: "A serialization test.",
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-02T00:00:00.000Z",
      },
      graph: createSampleGraph(),
      positions: createSamplePositions(),
    };

    // Serialize everything.

    const projectJson = serializeProjectMetadata(project.metadata);

    const graphJson = serializeGraph(project.graph);

    const layoutJson = serializeLayout(project.positions);

    const nodeFiles = Array.from(project.graph.nodes.values(), serializeNode);

    // Deserialize everything.

    const restoredNodes = nodeFiles.map(deserializeNode);

    const restoredProject: Project = {
      metadata: deserializeProjectMetadata(projectJson),

      graph: deserializeGraph(graphJson, restoredNodes),

      positions: deserializeLayout(layoutJson),
    };

    expect(restoredProject).toEqual(project);
  });
});
