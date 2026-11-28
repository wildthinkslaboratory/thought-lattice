import { useMemo } from "react";

import { ReactFlow, Background, Controls, MiniMap } from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import type { Graph } from "../../models/Graph";
import type { NodeId } from "../../models/Node";
import type { Position } from "../../models/Position";

import { toFlowGraph } from "./flowAdapter";

import styles from "./GraphPanel.module.css";

interface GraphPanelProps {
  graph: Graph;
  positions: ReadonlyMap<NodeId, Position>;
  selectedNodeId: NodeId | null;
  onSelectNode: (nodeId: NodeId | null) => void;
}

export default function GraphPanel({
  graph,
  positions,
  selectedNodeId,
  onSelectNode,
}: GraphPanelProps) {
  const { nodes, edges } = useMemo(
    () => toFlowGraph(graph, positions),
    [graph, positions],
  );

  const displayNodes = useMemo(
    () =>
      nodes.map((node) => ({
        ...node,
        selected: node.id === selectedNodeId,
      })),
    [nodes, selectedNodeId],
  );

  return (
    <section className={styles.panel}>
      <header className={styles.header}>Graph</header>

      <div className={styles.canvas}>
        <ReactFlow
          nodes={displayNodes}
          edges={edges}
          onNodeClick={(_, node) => onSelectNode(node.id)}
          onPaneClick={() => onSelectNode(null)}
          nodesDraggable={false}
          nodesConnectable={false}
          fitView
        >
          <Background />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </div>
    </section>
  );
}
