import type { ProjectMetadata } from "../models/Project";

import {
  SCHEMA_VERSION,
  parseVersionedJson,
  serializeJson,
} from "./serializationUtils";

export function serializeProjectMetadata(metadata: ProjectMetadata): string {
  return serializeJson({
    ...metadata,
    schemaVersion: SCHEMA_VERSION,
  });
}

export function deserializeProjectMetadata(text: string): ProjectMetadata {
  const data = parseVersionedJson(text);

  const { id, name, description, createdAt, updatedAt } = data;

  if (typeof id !== "string" || id === "") {
    throw new Error("Invalid project ID");
  }

  if (typeof name !== "string") {
    throw new Error("Invalid project name");
  }

  if (typeof description !== "string") {
    throw new Error("Invalid project description");
  }

  if (typeof createdAt !== "string") {
    throw new Error("Invalid project creation timestamp");
  }

  if (typeof updatedAt !== "string") {
    throw new Error("Invalid project update timestamp");
  }

  return {
    id,
    name,
    description,
    createdAt,
    updatedAt,
  };
}
