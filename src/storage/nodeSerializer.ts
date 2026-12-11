import { parse, stringify } from "yaml";

import type { Node } from "../models/Node";

export function serializeNode(node: Node): string {
  const metadata = {
    id: node.id,
    title: node.title,
    summary: node.summary,
    createdAt: node.createdAt,
    updatedAt: node.updatedAt,
    archived: node.archived,
    tagId: node.tagId,
  };

  const frontmatter = stringify(metadata);

  return `---\n${frontmatter}---\n\n${node.content}`;
}

export function deserializeNode(text: string): Node {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);

  if (!match) {
    throw new Error("Missing YAML frontmatter");
  }

  const metadata: unknown = parse(match[1]);

  validateMetadata(metadata);

  let content = text.slice(match[0].length);

  // Remove the separator inserted by serializeNode.
  content = content.replace(/^\r?\n/, "");

  return {
    id: metadata.id,
    title: metadata.title,
    summary: metadata.summary,
    createdAt: metadata.createdAt,
    updatedAt: metadata.updatedAt,
    archived: metadata.archived,
    tagId: metadata.tagId ?? null,
    content,
  };
}

type NodeMetadata = Omit<Node, "content">;

function validateMetadata(metadata: unknown): asserts metadata is NodeMetadata {
  if (
    typeof metadata !== "object" ||
    metadata === null ||
    Array.isArray(metadata)
  ) {
    throw new Error("Invalid node metadata");
  }

  const data = metadata as Record<string, unknown>;

  const stringFields = ["id", "title", "summary", "createdAt", "updatedAt"];

  for (const field of stringFields) {
    if (typeof data[field] !== "string") {
      throw new Error(`Invalid or missing node field: ${field}`);
    }
  }

  if (typeof data.archived !== "boolean") {
    throw new Error("Invalid or missing node field: archived");
  }

  if (data.id === "") {
    throw new Error("Node ID cannot be empty");
  }

  if (data.tagId && typeof data.tagId !== "string") {
    throw new Error("Invalid node field: tagId");
  }
}
