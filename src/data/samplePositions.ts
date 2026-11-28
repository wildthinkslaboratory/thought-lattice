import type { NodeId } from "../models/Node";
import type { Position } from "../models/Position";

export function createSamplePositions(): Map<NodeId, Position> {
  return new Map([
    ["observation-1", { x: 0, y: 0 }],
    ["observation-2", { x: 350, y: 0 }],

    ["hypothesis-a", { x: 0, y: 150 }],
    ["hypothesis-b", { x: 350, y: 150 }],

    ["experiment-1", { x: 0, y: 300 }],
    ["experiment-2", { x: 350, y: 300 }],

    ["conclusion-1", { x: 175, y: 450 }],
  ]);
}
