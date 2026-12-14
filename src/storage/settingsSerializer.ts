import type { GraphViewSettings } from "../models/GraphViewSettings";

import {
  SCHEMA_VERSION,
  parseVersionedJson,
  serializeJson,
} from "./serializationUtils";

export function serializeGraphViewSettings(
  graphViewSettings: GraphViewSettings,
): string {
  return serializeJson({
    ...graphViewSettings,
    schemaVersion: SCHEMA_VERSION,
  });
}

export function deserializeGraphViewSettings(text: string): GraphViewSettings {
  const data = parseVersionedJson(text);
  const { nodeDetailLevel, edgeRouting = "vertical" } = data;

  if (
    nodeDetailLevel !== "expanded" &&
    nodeDetailLevel !== "compact" &&
    nodeDetailLevel !== "structural"
  ) {
    throw new Error("Invalid node detail level type");
  }

  if (edgeRouting !== "vertical" && edgeRouting !== "floating") {
    throw new Error("Invalid edge routing type");
  }

  return {
    nodeDetailLevel,
    edgeRouting,
  };
}
