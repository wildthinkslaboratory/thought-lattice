import type { Tag } from "../models/Tag";

import {
  SCHEMA_VERSION,
  parseVersionedJson,
  serializeJson,
} from "./serializationUtils";

export function serializeTags(tags: Tag[]): string {
  return serializeJson({
    tags,
    schemaVersion: SCHEMA_VERSION,
  });
}

export function deserializeTags(text: string): Tag[] {
  const data = parseVersionedJson(text).tags;

  if (!Array.isArray(data)) {
    throw new Error("Invalid tags array");
  }

  const ids = new Set<string>();
  const names = new Set<string>();

  for (const tag of data) {
    if (typeof tag !== "object" || tag === null || Array.isArray(tag)) {
      throw new Error("Invalid tag in tags list");
    }

    if (typeof tag.id !== "string" || tag.id.trim() === "") {
      throw new Error("Invalid tag ID in tags list");
    }

    if (typeof tag.name !== "string" || tag.name.trim() === "") {
      throw new Error("Invalid tag name in tags list");
    }

    if (
      tag.color !== null &&
      (typeof tag.color !== "string" || !/^#[0-9a-fA-F]{6}$/.test(tag.color))
    ) {
      throw new Error("Invalid tag color in tags list");
    }

    const normalizedName = tag.name.trim().toLowerCase();

    if (ids.has(tag.id) || names.has(normalizedName)) {
      throw new Error("Duplicate tag in tags list");
    }

    ids.add(tag.id);
    names.add(normalizedName);
  }

  const tags: Tag[] = data;

  return tags;
}
