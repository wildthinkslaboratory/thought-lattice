import { MarkerType } from "@xyflow/react";
import type { Position } from "../../models/Position";
import type { Node as FlowNode, Edge as FlowEdge } from "@xyflow/react";
import type { Graph } from "../../models/Graph";
import type { NodeId } from "../../models/Node";
import type {
  GraphViewSettings,
  NodeDetailLevel,
} from "../../models/GraphViewSettings";

export type FlowNodeData = {
  label: string;
  summary: string;
  archived: boolean;
  detailLevel: NodeDetailLevel;
};

export type GraphFlowNode = FlowNode<FlowNodeData>;

// const nodes: GraphFlowNode[] = Array.from(graph.nodes.values(), (node) => ({
//   id: node.id,
//   type: "lattice",
//   position: positions.get(node.id) ?? { x: 0, y: 0 },
//   data: {
//     label: node.title,
//     summary: node.summary,
//     archived: node.archived,
//   },
// }));

export interface FlowGraph {
  nodes: GraphFlowNode[];
  edges: FlowEdge[];
}

export function toFlowGraph(
  graph: Graph,
  positions: ReadonlyMap<NodeId, Position>,
  viewSettings: GraphViewSettings,
): FlowGraph {
  const nodes: GraphFlowNode[] = Array.from(graph.nodes.values(), (node) => ({
    id: node.id,
    type: "lattice",
    position: positions.get(node.id) ?? { x: 0, y: 0 },
    data: {
      label: node.title,
      summary: node.summary,
      archived: node.archived,
      detailLevel: viewSettings.nodeDetailLevel,
    },
  }));

  const edges: FlowEdge[] = Array.from(graph.edges.values(), (edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.label,
    markerEnd: {
      type: MarkerType.ArrowClosed,
    },
  }));

  return { nodes, edges };
}
