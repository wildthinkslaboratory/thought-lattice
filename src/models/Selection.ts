import type { NodeId } from "./Node";
import type { EdgeId } from "./Edge";

export type Selection =
  | { type: "nodes"; ids: NodeId[] }
  | { type: "edge"; id: EdgeId }
  | null;

export function selectionsEqual(a: Selection, b: Selection): boolean {
  if (a === null || b === null) {
    return a === b;
  }

  if (a.type === "edge" && b.type === "edge") {
    return a.id === b.id;
  }

  if (a.type === "nodes" && b.type === "nodes") {
    if (a.ids.length !== b.ids.length) {
      return false;
    }

    const ids = new Set(a.ids);

    return b.ids.every((id) => ids.has(id));
  }

  return false;
}
