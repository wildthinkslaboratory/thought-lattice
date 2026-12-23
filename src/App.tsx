// React hooks
import { useState, useEffect, useRef } from "react";

// UI components
import MainToolbar from "./components/navigation/MainToolbar";
import GraphPanel from "./components/graph/GraphPanel";
import DocumentPanel from "./components/document/DocumentPanel";
import EdgePanel from "./components/document/EdgePanel";
import SplitPane from "./components/layout/SplitPane";
import ProjectPropertiesDialog from "./components/dialogs/ProjectPropertiesDialog";
import type { DocumentMode } from "./components/document/DocumentPanel";

// Application hooks
import { useProject } from "./hooks/useProject";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";

// Model types and defaults
import type { Node, NodeId } from "./models/Node";
import type { Edge, EdgeId } from "./models/Edge";
import type { Position } from "./models/Position";
import type { Selection } from "./models/Selection";
import type { ProjectMetadata } from "./models/Project";
import type { NodeDetailLevel, EdgeRouting } from "./models/GraphViewSettings";
import { defaultGraphViewSettings } from "./models/GraphViewSettings";

// Model factories and graph operations
import { createNode, createEdge } from "./models/factories";
import {
  addNode,
  addEdge,
  updateNode,
  updateEdge,
  removeNode,
  removeEdge,
  reconnectEdge,
} from "./graph/operations";

import type { Tag } from "./models/Tag";
import ManageTagsDialog from "./components/dialogs/ManageTagsDialog";
import { tagListsEqual } from "./storage/projectChanges";
import { selectionsEqual } from "./models/Selection";

import "./App.css";

export default function App() {
  // ---------------------------------------------------------------------------
  // 1. Project state and operations
  // ---------------------------------------------------------------------------
  // The custom hook owns project state, persistence and undo history.
  // Its returned values are read during render; its operations are called
  // by event handlers or passed to child components.

  const {
    project,
    directory,
    isDirty,
    isBusy,
    error,
    newProject,
    openProject,
    closeProject,
    save,
    updateProject,
    beginGroup,
    endGroup,
    clearError,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useProject();

  // ---------------------------------------------------------------------------
  // 2. Local UI state
  // ---------------------------------------------------------------------------
  // React preserves these values across renders. Calling a state setter
  // schedules a render; these values describe the UI, not the saved project.

  const [selection, setSelection] = useState<Selection>(null);
  const [propertiesOpen, setPropertiesOpen] = useState(false);
  const viewSettings = project?.graphViewSettings ?? defaultGraphViewSettings;

  const [documentMode, setDocumentMode] = useState<DocumentMode>("preview");
  const [isManageTagsDialogOpen, setIsManageTagsDialogOpen] = useState(false);

  // ---------------------------------------------------------------------------
  // 3. Persistent refs
  // ---------------------------------------------------------------------------
  // A ref persists across renders without triggering a render when changed.
  // GraphPanel registers its viewport-aware creation action here so the
  // application-level keyboard shortcut can invoke it.

  const createNodeActionRef = useRef<(() => void) | null>(null);

  // ---------------------------------------------------------------------------
  // 4. Derived data
  // ---------------------------------------------------------------------------
  // These values are computed from current state on each render. They
  // are not independent state and need no setters or synchronization effects.

  const selectedNode =
    selection?.type === "nodes" && selection.ids.length === 1
      ? project?.graph.nodes.get(selection.ids[0])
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

  // ---------------------------------------------------------------------------
  // 5. Event handlers
  // ---------------------------------------------------------------------------
  // These functions are defined during render but run in response to events.
  // They use the current render's state and are passed to children as props.
  // Project changes go through updateProject; UI changes use state setters.

  // Project lifecycle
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

  function handleCloseProject(): void {
    if (closeProject()) {
      setSelection(null);
      setPropertiesOpen(false);
    }
  }

  // Project properties
  function handleOpenProjectProperties(): void {
    if (!project || isBusy) {
      return;
    }

    endGroup();
    setPropertiesOpen(true);
  }

  function handleUpdateProjectMetadata(
    changes: Pick<ProjectMetadata, "name" | "description">,
  ): void {
    endGroup();

    updateProject((previous) => {
      if (
        changes.name === previous.metadata.name &&
        changes.description === previous.metadata.description
      ) {
        return previous;
      }

      return {
        ...previous,
        metadata: {
          ...previous.metadata,
          ...changes,
        },
      };
    });
  }

  // Undo and redo
  function handleUndo(): void {
    if (!canUndo || isBusy) {
      return;
    }

    undo();
  }

  function handleRedo(): void {
    if (!canRedo || isBusy) {
      return;
    }

    redo();
  }

  function handleSelect(nextSelection: Selection): void {
    if (selectionsEqual(selection, nextSelection)) {
      return;
    }

    endGroup();
    setSelection(nextSelection);
    setDocumentMode("preview");
  }

  // Graph view settings
  function handleNodeDetailLevelChange(level: NodeDetailLevel): void {
    updateProject((previous) => ({
      ...previous,
      graphViewSettings: {
        ...previous.graphViewSettings,
        nodeDetailLevel: level,
      },
    }));
  }

  // Graph view settings
  function handleEdgeRoutingChange(level: EdgeRouting): void {
    updateProject((previous) => ({
      ...previous,
      graphViewSettings: {
        ...previous.graphViewSettings,
        edgeRouting: level,
      },
    }));
  }

  // Node operations
  function handleCreateNode(position: Position) {
    if (!project || isBusy) {
      return;
    }

    endGroup();

    const node = createNode();

    updateProject((previous) => {
      const positions = new Map(previous.positions);

      positions.set(node.id, position);

      return {
        ...previous,
        graph: addNode(previous.graph, node),
        positions,
      };
    });

    setSelection({
      type: "nodes",
      ids: [node.id],
    });

    setDocumentMode("edit");
  }

  function handleUpdateNode(
    nodeId: NodeId,
    changes: Partial<Pick<Node, "title" | "summary" | "content" | "tagId">>,
  ) {
    updateProject((previous) => ({
      ...previous,
      graph: updateNode(previous.graph, nodeId, changes),
    }));
  }

  function handleMoveNodes(newPositions: ReadonlyMap<NodeId, Position>): void {
    updateProject((previous) => {
      const positions = new Map(previous.positions);
      let changed = false;

      for (const [nodeId, position] of newPositions) {
        const oldPosition = previous.positions.get(nodeId);

        if (
          oldPosition &&
          oldPosition.x === position.x &&
          oldPosition.y === position.y
        ) {
          continue;
        }

        positions.set(nodeId, position);
        changed = true;
      }

      if (!changed) {
        return previous;
      }

      return {
        ...previous,
        positions,
      };
    });
  }

  // Edge operations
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

  function handleReconnectEdge(
    edgeId: EdgeId,
    source: NodeId,
    target: NodeId,
  ): void {
    if (!project || isBusy) {
      return;
    }

    endGroup();

    updateProject((previous) => {
      const graph = reconnectEdge(previous.graph, edgeId, source, target);

      if (graph === previous.graph) {
        return previous;
      }

      return {
        ...previous,
        graph,
      };
    });
  }

  function handleDeleteSelection() {
    if (!project || !selection || isBusy) {
      return;
    }

    if (selection.type === "nodes") {
      const nodes = selection.ids
        .map((id) => project.graph.nodes.get(id))
        .filter((node): node is Node => node !== undefined);

      if (nodes.length === 0) {
        return;
      }

      const message =
        nodes.length === 1
          ? `Delete "${nodes[0].title}" and all its connected edges?`
          : `Delete ${nodes.length} nodes and all their connected edges?`;

      if (!window.confirm(message)) {
        return;
      }

      endGroup();

      updateProject((previous) => {
        const positions = new Map(previous.positions);
        let graph = previous.graph;

        for (const node of nodes) {
          positions.delete(node.id);
          graph = removeNode(graph, node.id);
        }

        return {
          ...previous,
          graph,
          positions,
        };
      });
    } else {
      const edgeId = selection.id;

      endGroup();

      updateProject((previous) => ({
        ...previous,
        graph: removeEdge(previous.graph, edgeId),
      }));
    }

    setSelection(null);
  }

  function handleOpenManageTagsDialog() {
    if (!project || isBusy) {
      return;
    }

    endGroup();
    setIsManageTagsDialogOpen(true);
  }

  function handleCancelManageTags() {
    setIsManageTagsDialogOpen(false);
  }

  function handleApplyTags(tags: Tag[]) {
    updateProject((project) => {
      if (tagListsEqual(project.tags, tags)) {
        return project;
      }

      const validTagIds = new Set(tags.map((tag) => tag.id));

      let graph = project.graph;

      for (const node of project.graph.nodes.values()) {
        if (node.tagId !== null && !validTagIds.has(node.tagId)) {
          graph = updateNode(graph, node.id, {
            tagId: null,
          });
        }
      }

      return {
        ...project,
        tags,
        graph,
      };
    });

    setIsManageTagsDialogOpen(false);
  }

  // ---------------------------------------------------------------------------
  // 6. Effects and browser event subscriptions
  // ---------------------------------------------------------------------------
  // Effects synchronize React with external systems after a render commits.
  // Dependencies determine when subscriptions are refreshed; cleanup removes
  // old listeners before re-running the effect or unmounting the component.

  // Handle project undo/redo outside editable text fields.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.defaultPrevented || event.isComposing) {
        return;
      }

      if (!(event.metaKey || event.ctrlKey) || event.altKey) {
        return;
      }

      if (event.key.toLowerCase() !== "z") {
        return;
      }

      const target = event.target;

      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest("input, textarea, .cm-editor"))
      ) {
        return;
      }

      event.preventDefault();

      if (isBusy) {
        return;
      }

      if (event.shiftKey) {
        if (canRedo) {
          redo();
        }
      } else {
        if (canUndo) {
          undo();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isBusy, canUndo, canRedo, undo, redo]);

  // Warn before unloading when there are unsaved changes or active work.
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

  // ---------------------------------------------------------------------------
  // 7. Keyboard shortcut registration
  // ---------------------------------------------------------------------------
  // This custom hook connects application actions to keyboard events.
  // Like the other hooks, it must be called unconditionally in a stable order.

  useKeyboardShortcuts({
    disabled: propertiesOpen,
    isBusy,
    hasProject: project !== null,
    isDirty,
    hasSelection: selection !== null,
    canUndo,
    canRedo,

    onNewProject: handleNewProject,
    onOpenProject: handleOpenProject,
    onSaveProject: save,
    onUndo: handleUndo,
    onRedo: handleRedo,
    onCreateNode: () => createNodeActionRef.current?.(),
    onDeleteSelection: handleDeleteSelection,
    onClearSelection: () => handleSelect(null),
  });

  // ---------------------------------------------------------------------------
  // 8. Rendering
  // ---------------------------------------------------------------------------
  // JSX describes the UI for the current state. React reconciles this tree
  // with the previous render. Child components receive data and callbacks
  // through props; conditional rendering determines which panels are mounted.

  return (
    <div className="app">
      <MainToolbar
        projectName={project?.metadata.name ?? null}
        isDirty={isDirty}
        isBusy={isBusy}
        onNewProject={handleNewProject}
        onOpenProject={handleOpenProject}
        onCloseProject={handleCloseProject}
        onSaveProject={save}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onProjectProperties={handleOpenProjectProperties}
        viewSettings={viewSettings}
        onNodeDetailLevelChange={handleNodeDetailLevelChange}
        onEdgeRoutingChange={handleEdgeRoutingChange}
        onManageTags={handleOpenManageTagsDialog}
      />

      {project ? (
        <SplitPane
          inert={isBusy}
          initialRatio={0.6}
          left={
            <GraphPanel
              graph={project.graph}
              positions={project.positions}
              tags={project.tags}
              selection={selection}
              viewSettings={viewSettings}
              onSelect={handleSelect}
              onCreateNode={handleCreateNode}
              onCreateEdge={handleCreateEdge}
              onReconnectEdge={handleReconnectEdge}
              onMoveNodes={handleMoveNodes}
              onDeleteSelection={handleDeleteSelection}
              onBeginUndoGroup={beginGroup}
              onEndUndoGroup={endGroup}
              createNodeActionRef={createNodeActionRef}
            />
          }
          right={
            selectedEdge && sourceNode && targetNode ? (
              <EdgePanel
                edge={selectedEdge}
                sourceNode={sourceNode}
                targetNode={targetNode}
                onUpdateEdge={handleUpdateEdge}
                onBeginUndoGroup={beginGroup}
                onEndUndoGroup={endGroup}
              />
            ) : (
              <DocumentPanel
                node={selectedNode}
                tags={project.tags}
                mode={documentMode}
                onModeChange={setDocumentMode}
                onUpdateNode={handleUpdateNode}
                onBeginUndoGroup={beginGroup}
                onEndUndoGroup={endGroup}
                projectDirectory={directory}
              />
            )
          }
        />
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
      {propertiesOpen && project && (
        <ProjectPropertiesDialog
          metadata={project.metadata}
          onApply={handleUpdateProjectMetadata}
          onClose={() => setPropertiesOpen(false)}
        />
      )}
      {isManageTagsDialogOpen && project && (
        <ManageTagsDialog
          tags={project.tags}
          onApply={handleApplyTags}
          onCancel={handleCancelManageTags}
        />
      )}
    </div>
  );
}
