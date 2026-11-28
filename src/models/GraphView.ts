import type { NodeId } from "./Node";
import type { Position } from "./Position";

export interface GraphView {
  readonly id: string;
  readonly name: string;
  readonly positions: ReadonlyMap<NodeId, Position>;
  readonly hiddenNodes: ReadonlySet<NodeId>;
  readonly showArchived: boolean;
}
