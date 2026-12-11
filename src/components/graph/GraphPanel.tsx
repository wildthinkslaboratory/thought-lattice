import { useMemo, useState, useRef, useEffect } from "react";
import { ReactFlow, Controls, MiniMap } from "@xyflow/react";
import type { Connection } from "@xyflow/react";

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

const nodeTypes = {
  lattice: LatticeNode,
};

interface HoverPreviewState {
  nodeId: NodeId;
  x: number;
  y: number;
}

const HOVER_DELAY = 400;
const PREVIEW_OFFSET = 12;
const NODE_CASCADE_OFFSET = 30;

interface GraphPanelProps {
  graph: Graph;
  positions: ReadonlyMap<NodeId, Position>;
  selection: Selection;
  viewSettings: GraphViewSettings;
  onSelect: (selection: Selection) => void;
  onCreateNode: (position: Position) => void;
  createNodeActionRef: RefObject<(() => void) | null>;
  onCreateEdge: (source: NodeId, target: NodeId) => void;
  onMoveNode: (nodeId: NodeId, position: Position) => void;
  onDeleteSelection: () => void;
  onBeginUndoGroup: () => void;
  onEndUndoGroup: () => void;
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
  onMoveNode,
  onDeleteSelection,
  onBeginUndoGroup,
  onEndUndoGroup,
  tags,
}: GraphPanelProps) {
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

  const displayNodes = useMemo(
    () =>
      nodes.map((node) => ({
        ...node,
        selected: selection?.type === "node" && selection.id === node.id,
      })),
    [nodes, selection],
  );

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
          onNodeClick={(_, node) => {
            onSelect({ type: "node", id: node.id });
          }}
          onEdgeClick={(_, edge) => {
            onSelect({ type: "edge", id: edge.id });
          }}
          onPaneClick={() => {
            onSelect(null);
          }}
          onConnect={handleConnect}
          isValidConnection={(connection) =>
            connection.source !== connection.target
          }
          nodesDraggable={true}
          onNodeDragStart={() => onBeginUndoGroup()}
          onNodeDrag={(_, node) => {
            resetNodePlacement();
            onMoveNode(node.id, node.position);
          }}
          onNodeDragStop={(_, node) => {
            onMoveNode(node.id, node.position);
            onEndUndoGroup();
          }}
          nodesConnectable={true}
          fitView
          deleteKeyCode={null}
          multiSelectionKeyCode={null}
          selectionKeyCode={null}
          onNodeMouseEnter={handleNodeMouseEnter}
          onNodeMouseLeave={clearHoverPreview}
          onInit={(instance) => {
            flowInstanceRef.current = instance;
          }}
          onMoveStart={resetNodePlacement}
        >
          {/* <Background /> */}
          <Controls />
          <MiniMap />
        </ReactFlow>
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
