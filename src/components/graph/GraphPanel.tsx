import { useMemo, useState, useRef, useEffect } from "react";
import { ReactFlow, Controls, MiniMap, SelectionMode } from "@xyflow/react";
import type { Connection } from "@xyflow/react";
import type { OnReconnect } from "@xyflow/react";
import type { OnNodesChange, OnEdgesChange } from "@xyflow/react";

// import corkImage from "../../assets/cork-small.jpg";

// console.log(corkImage);

import "@xyflow/react/dist/style.css";
import type { Graph } from "../../models/Graph";
import type { NodeId } from "../../models/Node";
import type { Position } from "../../models/Position";
import { toFlowGraph } from "./flowAdapter";
import LatticeNode from "./LatticeNode";
import styles from "./GraphPanel.module.css";
import type { Selection } from "../../models/Selection";
import type { GraphViewSettings } from "../../models/GraphViewSettings";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { GraphFlowNode } from "./flowAdapter";
import NodeHoverPreview from "./NodeHoverPreview";
import type { RefObject } from "react";
import type { ReactFlowInstance } from "@xyflow/react";
import type { Tag } from "../../models/Tag";
import FloatingEdge from "./FloatingEdge";

const nodeTypes = {
  lattice: LatticeNode,
};

const edgeTypes = {
  floating: FloatingEdge,
};

interface HoverPreviewState {
  nodeId: NodeId;
  x: number;
  y: number;
}

const HOVER_DELAY = 400;
const PREVIEW_OFFSET = 12;
const NODE_CASCADE_OFFSET = 30;

interface PaneContextMenu {
  screenPosition: Position;
  graphPosition: Position;
}

interface GraphPanelProps {
  graph: Graph;
  positions: ReadonlyMap<NodeId, Position>;
  selection: Selection;
  viewSettings: GraphViewSettings;
  onSelect: (selection: Selection) => void;
  onCreateNode: (position: Position) => void;
  createNodeActionRef: RefObject<(() => void) | null>;
  onCreateEdge: (source: NodeId, target: NodeId) => void;
  onMoveNodes: (positions: ReadonlyMap<NodeId, Position>) => void;
  onDeleteSelection: () => void;
  onBeginUndoGroup: () => void;
  onEndUndoGroup: () => void;
  onReconnectEdge: (edgeId: string, source: NodeId, target: NodeId) => void;
  tags: Tag[];
}

export default function GraphPanel({
  graph,
  positions,
  selection,
  viewSettings,
  onSelect,
  onCreateNode,
  createNodeActionRef,
  onCreateEdge,
  onMoveNodes,
  onDeleteSelection,
  onBeginUndoGroup,
  onEndUndoGroup,
  onReconnectEdge,
  tags,
}: GraphPanelProps) {
  const [contextMenu, setContextMenu] = useState<PaneContextMenu | null>(null);
  const tagsById = useMemo(
    () => new Map(tags.map((tag) => [tag.id, tag])),
    [tags],
  );

  const { nodes, edges } = useMemo(
    () => toFlowGraph(graph, positions, viewSettings, tagsById),
    [graph, positions, viewSettings, tagsById],
  );
  const canvasRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hoverPreview, setHoverPreview] = useState<HoverPreviewState | null>(
    null,
  );
  const flowInstanceRef = useRef<ReactFlowInstance<GraphFlowNode> | null>(null);
  const placementCount = useRef(0);

  const displayNodes = useMemo(() => {
    const selectedIds = new Set(
      selection?.type === "nodes" ? selection.ids : [],
    );

    return nodes.map((node) => ({
      ...node,
      selected: selectedIds.has(node.id),
    }));
  }, [nodes, selection]);

  const displayEdges = useMemo(
    () =>
      edges.map((edge) => ({
        ...edge,
        selected: selection?.type === "edge" && selection.id === edge.id,
      })),
    [edges, selection],
  );

  function handleConnect(connection: Connection) {
    const { source, target } = connection;

    if (source && target && source !== target) {
      onCreateEdge(source, target);
    }
  }

  const handleReconnect: OnReconnect = (oldEdge, newConnection) => {
    onReconnectEdge(oldEdge.id, newConnection.source, newConnection.target);
  };

  function clearHoverPreview(): void {
    if (hoverTimer.current !== null) {
      clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }

    setHoverPreview(null);
  }

  function handleNodeMouseEnter(
    event: ReactMouseEvent,
    node: GraphFlowNode,
  ): void {
    clearHoverPreview();

    if (viewSettings.nodeDetailLevel === "expanded") {
      return;
    }

    if (viewSettings.nodeDetailLevel === "compact" && !node.data.summary) {
      return;
    }

    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const canvasRect = canvas.getBoundingClientRect();
    const nodeRect = event.currentTarget.getBoundingClientRect();

    const x = nodeRect.right - canvasRect.left + PREVIEW_OFFSET;

    const y = nodeRect.top - canvasRect.top;

    hoverTimer.current = setTimeout(() => {
      hoverTimer.current = null;

      setHoverPreview({
        nodeId: node.id,
        x,
        y,
      });
    }, HOVER_DELAY);
  }

  function handlePaneContextMenu(event: MouseEvent | ReactMouseEvent): void {
    event.preventDefault();

    const flow = flowInstanceRef.current;
    if (!flow) return;

    const screenPosition = {
      x: event.clientX,
      y: event.clientY,
    };

    const graphPosition = flow.screenToFlowPosition(screenPosition);

    setContextMenu({
      screenPosition,
      graphPosition,
    });
  }

  function handleContextMenuAddNode() {
    if (!contextMenu) return;

    onCreateNode(contextMenu.graphPosition);
    setContextMenu(null);
  }

  function getNewNodePosition(): Position | null {
    const canvas = canvasRef.current;
    const flow = flowInstanceRef.current;

    if (!canvas || !flow) {
      return null;
    }

    const rect = canvas.getBoundingClientRect();

    const offset = placementCount.current * NODE_CASCADE_OFFSET;

    const screenPosition = {
      x: rect.left + rect.width / 2 + offset,
      y: rect.top + rect.height / 2 + offset,
    };

    return flow.screenToFlowPosition(screenPosition);
  }

  function handleAddNode(): void {
    const position = getNewNodePosition();

    if (!position) {
      return;
    }

    onCreateNode(position);

    placementCount.current += 1;
  }

  function handleDragStart(): void {
    clearHoverPreview();
    onBeginUndoGroup();
  }

  function handleDrag(nodes: GraphFlowNode[]): void {
    resetNodePlacement();

    const newPositions = new Map<NodeId, Position>(
      nodes.map((node) => [node.id, node.position]),
    );

    onMoveNodes(newPositions);
  }

  function handleDragStop(nodes: GraphFlowNode[]): void {
    handleDrag(nodes);
    onEndUndoGroup();
  }

  const handleNodesChange: OnNodesChange<GraphFlowNode> = (changes) => {
    const selectionChanges = changes.getByType("select");

    if (selectionChanges.length === 0) {
      return;
    }

    const selectedIds = new Set<NodeId>(
      selection?.type === "nodes" ? selection.ids : [],
    );

    for (const change of selectionChanges) {
      if (change.selected) {
        selectedIds.add(change.id);
      } else {
        selectedIds.delete(change.id);
      }
    }

    onSelect(
      selectedIds.size > 0 ? { type: "nodes", ids: [...selectedIds] } : null,
    );
  };

  const handleEdgesChange: OnEdgesChange = (changes) => {
    const selectionChanges = changes.getByType("select");

    for (const change of selectionChanges) {
      if (change.selected) {
        onSelect({
          type: "edge",
          id: change.id,
        });
      } else if (selection?.type === "edge" && selection.id === change.id) {
        onSelect(null);
      }
    }
  };

  useEffect(() => {
    createNodeActionRef.current = handleAddNode;

    return () => {
      createNodeActionRef.current = null;
    };
  });

  function resetNodePlacement(): void {
    placementCount.current = 0;
  }

  useEffect(() => {
    return () => {
      if (hoverTimer.current !== null) {
        clearTimeout(hoverTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!contextMenu) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Element &&
        event.target.closest(`.${styles.contextMenu}`)
      ) {
        return;
      }

      setContextMenu(null);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setContextMenu(null);
      }
    }

    function closeMenu() {
      setContextMenu(null);
    }

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", closeMenu);

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", closeMenu);
    };
  }, [contextMenu]);

  const hoveredNode = hoverPreview
    ? graph.nodes.get(hoverPreview.nodeId)
    : undefined;

  return (
    <section className={styles.panel}>
      <header className={styles.header}>
        <span>Graph</span>

        <div className={styles.actions}>
          <button type="button" onClick={handleAddNode}>
            + Node
          </button>

          <button
            type="button"
            className={styles.deleteButton}
            disabled={selection === null}
            onClick={onDeleteSelection}
          >
            Delete
          </button>
        </div>
      </header>
      <div
        ref={canvasRef}
        className={styles.canvas}
        // style={{ backgroundImage: `url("${corkImage}")` }}
      >
        <ReactFlow<GraphFlowNode>
          nodes={displayNodes}
          edges={displayEdges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={handleNodesChange}
          onEdgesChange={handleEdgesChange}
          onConnect={handleConnect}
          isValidConnection={(connection) =>
            connection.source !== connection.target
          }
          nodesDraggable={true}
          nodesConnectable={true}
          onNodeDragStart={handleDragStart}
          onNodeDrag={(_, _node, nodes) => handleDrag(nodes)}
          onNodeDragStop={(_, _node, nodes) => handleDragStop(nodes)}
          onSelectionDragStart={handleDragStart}
          onSelectionDrag={(_, nodes) => handleDrag(nodes)}
          onSelectionDragStop={(_, nodes) => handleDragStop(nodes)}
          multiSelectionKeyCode="Shift"
          selectionKeyCode="Shift"
          selectionMode={SelectionMode.Partial}
          selectionOnDrag={false}
          elementsSelectable={true}
          panOnDrag={true}
          fitView
          deleteKeyCode={null}
          onNodeMouseEnter={handleNodeMouseEnter}
          onNodeMouseLeave={clearHoverPreview}
          onInit={(instance) => {
            flowInstanceRef.current = instance;
          }}
          onMoveStart={resetNodePlacement}
          onPaneContextMenu={handlePaneContextMenu}
          onPaneClick={() => setContextMenu(null)}
          edgesReconnectable={true}
          onReconnect={handleReconnect}
        >
          <Controls />
          <MiniMap />
        </ReactFlow>
        {contextMenu && (
          <div
            className={styles.contextMenu}
            style={{
              left: contextMenu.screenPosition.x,
              top: contextMenu.screenPosition.y,
            }}
          >
            <button onClick={handleContextMenuAddNode}>Add Node</button>
          </div>
        )}
        {hoverPreview && hoveredNode && (
          <NodeHoverPreview
            title={hoveredNode.title}
            summary={hoveredNode.summary}
            detailLevel={viewSettings.nodeDetailLevel}
            x={hoverPreview.x}
            y={hoverPreview.y}
          />
        )}
      </div>
    </section>
  );
}
