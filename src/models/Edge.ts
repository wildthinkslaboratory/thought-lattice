import type { NodeId } from "./Node";

export type EdgeId = string;

export interface Edge {
  id: EdgeId;
  source: NodeId;
  target: NodeId;
  label?: string;
  annotation?: string;
  createdAt: string;
}
