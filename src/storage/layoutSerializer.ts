import type { NodeId } from "../models/Node";
import type { Position } from "../models/Position";

import {
  SCHEMA_VERSION,
  isRecord,
  parseVersionedJson,
  serializeJson,
} from "./serializationUtils";

export function serializeLayout(
  positions: ReadonlyMap<NodeId, Position>,
): string {
  return serializeJson({
    schemaVersion: SCHEMA_VERSION,
    positions: Object.fromEntries(positions),
  });
}

export function deserializeLayout(text: string): Map<NodeId, Position> {
  const data = parseVersionedJson(text);

  if (!isRecord(data.positions)) {
    throw new Error("Missing or invalid positions object");
  }

  const positions = new Map<NodeId, Position>();

  for (const [nodeId, value] of Object.entries(data.positions)) {
    if (nodeId === "") {
      throw new Error("Invalid node ID in layout");
    }

    if (!isRecord(value)) {
      throw new Error(`Invalid position for node: ${nodeId}`);
    }

    const { x, y } = value;

    if (
      typeof x !== "number" ||
      typeof y !== "number" ||
      !Number.isFinite(x) ||
      !Number.isFinite(y)
    ) {
      throw new Error(`Invalid coordinates for node: ${nodeId}`);
    }

    positions.set(nodeId, { x, y });
  }

  return positions;
}
