import type { NodeId } from "../models/Node";
import type { Position } from "../models/Position";

export function getNewNodePosition(
  positions: ReadonlyMap<NodeId, Position>,
): Position {
  if (positions.size === 0) {
    return { x: 0, y: 0 };
  }

  let maxX = -Infinity;
  let minY = Infinity;

  for (const position of positions.values()) {
    maxX = Math.max(maxX, position.x);
    minY = Math.min(minY, position.y);
  }

  return {
    x: maxX + 350,
    y: minY,
  };
}
