import { useState, useEffect } from "react";

import MainToolbar from "./components/navigation/MainToolbar";
import GraphPanel from "./components/graph/GraphPanel";
import DocumentPanel from "./components/document/DocumentPanel";
import EdgePanel from "./components/document/EdgePanel";
import type { Node, NodeId } from "./models/Node";
import type { Edge, EdgeId } from "./models/Edge";
import type { Position } from "./models/Position";
import type { Selection } from "./models/Selection";

import { createNode, createEdge } from "./models/factories";

import {
  addNode,
  addEdge,
  updateNode,
  updateEdge,
  removeNode,
  removeEdge,
} from "./graph/operations";

import { getNewNodePosition } from "./layout/placement";

import { useProject } from "./hooks/useProject";

import "./App.css";

export default function App() {
  const {
    project,
    isDirty,
    isBusy,
    error,
    newProject,
    openProject,
    save,
    updateProject,
    clearError,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useProject();

  const [selection, setSelection] = useState<Selection>(null);

  // Project lifecycle operations.

  async function handleNewProject() {
    if (await newProject()) {
      setSelection(null);
    }
  }

  async function handleOpenProject() {
    if (await openProject()) {
      setSelection(null);
    }
  }

  function handleUndo(): void {
    if (!canUndo || isBusy) {
      return;
    }

    undo();
    setSelection(null);
  }

  function handleRedo(): void {
    if (!canRedo || isBusy) {
      return;
    }

    redo();
    setSelection(null);
  }

  // Protect against closing or refreshing the browser.

  useEffect(() => {
    if (!isDirty && !isBusy) {
      return;
    }

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isDirty, isBusy]);

  // Determine the currently selected object.

  const selectedNode =
    selection?.type === "node"
      ? project?.graph.nodes.get(selection.id)
      : undefined;

  const selectedEdge =
    selection?.type === "edge"
      ? project?.graph.edges.get(selection.id)
      : undefined;

  const sourceNode = selectedEdge
    ? project?.graph.nodes.get(selectedEdge.source)
    : undefined;

  const targetNode = selectedEdge
    ? project?.graph.nodes.get(selectedEdge.target)
    : undefined;

  // Node operations.

  function handleCreateNode() {
    if (!project || isBusy) {
      return;
    }

    const node = createNode();

    updateProject((previous) => {
      const positions = new Map(previous.positions);

      positions.set(node.id, getNewNodePosition(positions));

      return {
        ...previous,
        graph: addNode(previous.graph, node),
        positions,
      };
    });

    setSelection({
      type: "node",
      id: node.id,
    });
  }

  function handleUpdateNode(
    nodeId: NodeId,
    changes: Partial<Pick<Node, "title" | "summary" | "content">>,
  ) {
    updateProject((previous) => ({
      ...previous,
      graph: updateNode(previous.graph, nodeId, changes),
    }));
  }

  function handleMoveNode(nodeId: NodeId, position: Position) {
    updateProject((previous) => {
      const positions = new Map(previous.positions);

      positions.set(nodeId, position);

      return {
        ...previous,
        positions,
      };
    });
  }

  // Edge operations.

  function handleCreateEdge(source: NodeId, target: NodeId) {
    if (!project || isBusy || source === target) {
      return;
    }

    const edge = createEdge(source, target);

    updateProject((previous) => ({
      ...previous,
      graph: addEdge(previous.graph, edge),
    }));

    setSelection({
      type: "edge",
      id: edge.id,
    });
  }

  function handleUpdateEdge(
    edgeId: EdgeId,
    changes: Partial<Pick<Edge, "label" | "annotation">>,
  ) {
    updateProject((previous) => ({
      ...previous,
      graph: updateEdge(previous.graph, edgeId, changes),
    }));
  }

  // Deletion.

  function handleDeleteSelection() {
    if (!project || !selection || isBusy) {
      return;
    }

    if (selection.type === "node") {
      const node = project.graph.nodes.get(selection.id);

      if (!node) {
        return;
      }

      if (
        !window.confirm(`Delete "${node.title}" and all its connected edges?`)
      ) {
        return;
      }

      updateProject((previous) => {
        const positions = new Map(previous.positions);

        positions.delete(node.id);

        return {
          ...previous,
          graph: removeNode(previous.graph, node.id),
          positions,
        };
      });
    } else {
      const edgeId = selection.id;

      updateProject((previous) => ({
        ...previous,
        graph: removeEdge(previous.graph, edgeId),
      }));
    }

    setSelection(null);
  }

  // Render the application.

  return (
    <div className="app">
      <MainToolbar
        projectName={project?.metadata.name ?? null}
        isDirty={isDirty}
        isBusy={isBusy}
        onNewProject={handleNewProject}
        onOpenProject={handleOpenProject}
        onSaveProject={save}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={handleUndo}
        onRedo={handleRedo}
      />

      {project ? (
        <main className="workspace" inert={isBusy}>
          <GraphPanel
            graph={project.graph}
            positions={project.positions}
            selection={selection}
            onSelect={setSelection}
            onCreateNode={handleCreateNode}
            onCreateEdge={handleCreateEdge}
            onMoveNode={handleMoveNode}
            onDeleteSelection={handleDeleteSelection}
          />

          <div className="panel-divider" />

          {selectedEdge && sourceNode && targetNode ? (
            <EdgePanel
              edge={selectedEdge}
              sourceNode={sourceNode}
              targetNode={targetNode}
              onUpdateEdge={handleUpdateEdge}
            />
          ) : (
            <DocumentPanel
              node={selectedNode}
              onUpdateNode={handleUpdateNode}
            />
          )}
        </main>
      ) : (
        <main className="welcome-screen">
          <h1>Thought Lattice</h1>

          <p>Create a new project or open an existing one.</p>

          <div className="welcome-actions">
            <button disabled={isBusy} onClick={handleNewProject}>
              New Project
            </button>

            <button disabled={isBusy} onClick={handleOpenProject}>
              Open Project
            </button>
          </div>
        </main>
      )}

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>

          <button onClick={clearError}>Dismiss</button>
        </div>
      )}
    </div>
  );
}
