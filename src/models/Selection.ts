import type { NodeId } from "./Node";
import type { EdgeId } from "./Edge";

export type Selection =
  | { type: "node"; id: NodeId }
  | { type: "edge"; id: EdgeId }
  | null;
