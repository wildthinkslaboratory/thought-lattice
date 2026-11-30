import { useState } from "react";

import type { Project } from "../../models/Project";

import { createSampleGraph } from "../../data/sampleGraph";
import { createSamplePositions } from "../../data/samplePositions";

import { selectDirectory } from "../../storage/fileSystem";

import {
  createProject,
  saveProject,
  loadProject,
} from "../../storage/projectStorage";

export default function ProjectStorageTest() {
  const [output, setOutput] = useState<string[]>([]);
  const [running, setRunning] = useState(false);

  function log(message: string) {
    setOutput((previous) => [...previous, message]);
  }

  async function runTest() {
    setOutput([]);
    setRunning(true);

    try {
      const directory = await selectDirectory();

      if (!directory) {
        log("Directory selection canceled.");
        return;
      }

      log(`Selected directory: ${directory.name}`);

      // Create an empty project.

      const emptySession = await createProject(
        directory,
        "Control System Investigation",
        "Testing Thought Lattice project storage.",
      );

      const emptyProject = emptySession.project;

      log(`Created project: ${emptyProject.metadata.name}`);
      log(`Project ID: ${emptyProject.metadata.id}`);

      // Populate the project with our sample graph.

      const project: Project = {
        ...emptyProject,
        graph: createSampleGraph(),
        positions: createSamplePositions(),
      };

      log(`Original nodes: ${project.graph.nodes.size}`);
      log(`Original edges: ${project.graph.edges.size}`);

      // Save the project.

      const savedSession = await saveProject({
        ...emptySession,
        project,
      });

      const savedProject = savedSession.project;

      log("Project saved.");

      // Load the project from disk.

      const loadedSession = await loadProject(directory);
      const loadedProject = loadedSession.project;

      log("Project loaded.");

      log(`Loaded nodes: ${loadedProject.graph.nodes.size}`);
      log(`Loaded edges: ${loadedProject.graph.edges.size}`);
      log(`Loaded positions: ${loadedProject.positions.size}`);

      // Compare metadata.

      const metadataMatch =
        JSON.stringify(savedProject.metadata) ===
        JSON.stringify(loadedProject.metadata);

      log(`Metadata matches: ${metadataMatch}`);

      // Compare nodes.

      //   const nodesMatch =
      //     savedProject.graph.nodes.size === loadedProject.graph.nodes.size &&
      //     Array.from(savedProject.graph.nodes).every(
      //       ([id, node]) =>
      //         JSON.stringify(node) ===
      //         JSON.stringify(loadedProject.graph.nodes.get(id)),
      //     );

      const nodesMatch =
        savedProject.graph.nodes.size === loadedProject.graph.nodes.size &&
        Array.from(savedProject.graph.nodes).every(([id, node]) => {
          const loadedNode = loadedProject.graph.nodes.get(id);

          return (
            loadedNode !== undefined &&
            node.id === loadedNode.id &&
            node.title === loadedNode.title &&
            node.summary === loadedNode.summary &&
            node.content === loadedNode.content &&
            node.createdAt === loadedNode.createdAt &&
            node.updatedAt === loadedNode.updatedAt &&
            node.archived === loadedNode.archived
          );
        });

      log(`Nodes match: ${nodesMatch}`);

      // Compare edges.

      const edgesMatch =
        savedProject.graph.edges.size === loadedProject.graph.edges.size &&
        Array.from(savedProject.graph.edges).every(([id, edge]) => {
          const loadedEdge = loadedProject.graph.edges.get(id);

          return (
            loadedEdge !== undefined &&
            edge.id === loadedEdge.id &&
            edge.source === loadedEdge.source &&
            edge.target === loadedEdge.target &&
            edge.label === loadedEdge.label &&
            edge.annotation === loadedEdge.annotation &&
            edge.createdAt === loadedEdge.createdAt
          );
        });

      log(`Edges match: ${edgesMatch}`);

      // Compare positions.

      const positionsMatch =
        savedProject.positions.size === loadedProject.positions.size &&
        Array.from(savedProject.positions).every(([id, position]) => {
          const loadedPosition = loadedProject.positions.get(id);

          return (
            loadedPosition !== undefined &&
            position.x === loadedPosition.x &&
            position.y === loadedPosition.y
          );
        });

      log(`Positions match: ${positionsMatch}`);

      const success =
        metadataMatch && nodesMatch && edgesMatch && positionsMatch;

      log(success ? "PROJECT ROUND TRIP PASSED" : "PROJECT ROUND TRIP FAILED");

      log("Project files retained for inspection.");
    } catch (error) {
      log(`ERROR: ${error instanceof Error ? error.message : String(error)}`);

      console.error(error);
    } finally {
      setRunning(false);
    }
  }

  return (
    <section style={{ padding: "24px" }}>
      <h2>Project Storage Test</h2>

      <button type="button" disabled={running} onClick={runTest}>
        {running ? "Running..." : "Run Project Storage Test"}
      </button>

      <pre
        style={{
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
        }}
      >
        {output.join("\n")}
      </pre>
    </section>
  );
}
