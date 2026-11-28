import type { Node, NodeId } from "./Node";
import type { Edge, EdgeId } from "./Edge";

export interface Graph {
  readonly nodes: ReadonlyMap<NodeId, Node>;
  readonly edges: ReadonlyMap<EdgeId, Edge>;
}
