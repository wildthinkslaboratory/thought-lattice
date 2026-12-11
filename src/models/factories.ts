import type { Node, NodeId } from "./Node";
import type { Edge } from "./Edge";
import type { ProjectMetadata } from "./Project";

export function createNode(
  title: string = "Untitled",
  summary: string = "",
  content: string = "",
): Node {
  const timestamp = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    title,
    summary,
    content,
    createdAt: timestamp,
    updatedAt: timestamp,
    archived: false,
    tagId: null,
  };
}

export function createEdge(
  source: NodeId,
  target: NodeId,
  label?: string,
): Edge {
  return {
    id: crypto.randomUUID(),
    source,
    target,
    label,
    createdAt: new Date().toISOString(),
  };
}

export function createProjectMetadata(
  name: string = "Untitled Project",
  description: string = "",
): ProjectMetadata {
  const timestamp = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    name,
    description,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}
