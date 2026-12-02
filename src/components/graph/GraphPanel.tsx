import { useMemo } from "react";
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

const nodeTypes = {
  lattice: LatticeNode,
};

interface GraphPanelProps {
  graph: Graph;
  positions: ReadonlyMap<NodeId, Position>;
  selection: Selection;
  viewSettings: GraphViewSettings;
  onSelect: (selection: Selection) => void;
  onCreateNode: () => void;
  onCreateEdge: (source: NodeId, target: NodeId) => void;
  onMoveNode: (nodeId: NodeId, position: Position) => void;
  onDeleteSelection: () => void;
  onBeginUndoGroup: () => void;
  onEndUndoGroup: () => void;
}

export default function GraphPanel({
  graph,
  positions,
  selection,
  viewSettings,
  onSelect,
  onCreateNode,
  onCreateEdge,
  onMoveNode,
  onDeleteSelection,
  onBeginUndoGroup,
  onEndUndoGroup,
}: GraphPanelProps) {
  const { nodes, edges } = useMemo(
    () => toFlowGraph(graph, positions, viewSettings),
    [graph, positions, viewSettings],
  );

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

  return (
    <section className={styles.panel}>
      <header className={styles.header}>
        <span>Graph</span>

        <div className={styles.actions}>
          <button type="button" onClick={onCreateNode}>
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
        className={styles.canvas}
        // style={{ backgroundImage: `url("${corkImage}")` }}
      >
        <ReactFlow
          nodes={displayNodes}
          edges={displayEdges}
          nodeTypes={nodeTypes}
          onNodeClick={(_, node) => onSelect({ type: "node", id: node.id })}
          onEdgeClick={(_, edge) => onSelect({ type: "edge", id: edge.id })}
          onPaneClick={() => onSelect(null)}
          onConnect={handleConnect}
          isValidConnection={(connection) =>
            connection.source !== connection.target
          }
          nodesDraggable={true}
          onNodeDragStart={() => onBeginUndoGroup()}
          onNodeDrag={(_, node) => onMoveNode(node.id, node.position)}
          onNodeDragStop={(_, node) => {
            onMoveNode(node.id, node.position);
            onEndUndoGroup();
          }}
          nodesConnectable={true}
          fitView
          deleteKeyCode={null}
          multiSelectionKeyCode={null}
          selectionKeyCode={null}
        >
          {/* <Background /> */}
          <Controls />
          <MiniMap />
        </ReactFlow>
      </div>
    </section>
  );
}
