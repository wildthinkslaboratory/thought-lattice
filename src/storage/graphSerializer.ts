import type { Graph } from "../models/Graph";
import type { Node, NodeId } from "../models/Node";
import type { Edge, EdgeId } from "../models/Edge";

import {
  SCHEMA_VERSION,
  isRecord,
  parseVersionedJson,
  serializeJson,
} from "./serializationUtils";

export function serializeGraph(graph: Graph): string {
  return serializeJson({
    schemaVersion: SCHEMA_VERSION,
    edges: Array.from(graph.edges.values()),
  });
}

export function deserializeGraph(text: string, nodes: Iterable<Node>): Graph {
  const data = parseVersionedJson(text);

  if (!Array.isArray(data.edges)) {
    throw new Error("Missing or invalid edges array");
  }

  const nodeMap = new Map<NodeId, Node>();
  const edgeMap = new Map<EdgeId, Edge>();

  for (const node of nodes) {
    if (nodeMap.has(node.id)) {
      throw new Error(`Duplicate node ID: ${node.id}`);
    }

    nodeMap.set(node.id, node);
  }

  for (const rawEdge of data.edges) {
    const edge = deserializeEdge(rawEdge);

    if (edgeMap.has(edge.id)) {
      throw new Error(`Duplicate edge ID: ${edge.id}`);
    }

    if (!nodeMap.has(edge.source)) {
      throw new Error(`Missing source node: ${edge.source}`);
    }

    if (!nodeMap.has(edge.target)) {
      throw new Error(`Missing target node: ${edge.target}`);
    }

    if (edge.source === edge.target) {
      throw new Error(`Self-loop not allowed: ${edge.id}`);
    }

    edgeMap.set(edge.id, edge);
  }

  return {
    nodes: nodeMap,
    edges: edgeMap,
  };
}

function deserializeEdge(value: unknown): Edge {
  if (!isRecord(value)) {
    throw new Error("Invalid edge");
  }

  const { id, source, target, label, annotation, createdAt } = value;

  if (typeof id !== "string" || id === "") {
    throw new Error("Invalid edge ID");
  }

  if (typeof source !== "string" || source === "") {
    throw new Error("Invalid edge source");
  }

  if (typeof target !== "string" || target === "") {
    throw new Error("Invalid edge target");
  }

  if (typeof createdAt !== "string") {
    throw new Error("Invalid edge creation timestamp");
  }

  if (label !== undefined && typeof label !== "string") {
    throw new Error("Invalid edge label");
  }

  if (annotation !== undefined && typeof annotation !== "string") {
    throw new Error("Invalid edge annotation");
  }

  return {
    id,
    source,
    target,
    createdAt,
    ...(label !== undefined ? { label } : {}),
    ...(annotation !== undefined ? { annotation } : {}),
  };
}
