import type { Graph } from "../models/Graph";
import type { Node, NodeId } from "../models/Node";
import type { Edge, EdgeId } from "../models/Edge";

// Graph creation

export function createGraph(): Graph {
  return {
    nodes: new Map(),
    edges: new Map(),
  };
}

// Node operations

export function addNode(graph: Graph, node: Node): Graph {
  if (graph.nodes.has(node.id)) {
    throw new Error(`Node ${node.id} already exists`);
  }

  const nodes = new Map(graph.nodes);
  nodes.set(node.id, node);

  return { ...graph, nodes };
}

export function getNode(graph: Graph, nodeId: NodeId): Node | undefined {
  return graph.nodes.get(nodeId);
}

export function updateNode(
  graph: Graph,
  nodeId: NodeId,
  changes: Partial<Omit<Node, "id" | "createdAt">>,
): Graph {
  const node = graph.nodes.get(nodeId);

  if (!node) {
    throw new Error(`Node ${nodeId} does not exist`);
  }

  const nodes = new Map(graph.nodes);

  nodes.set(nodeId, {
    ...node,
    ...changes,
    updatedAt: new Date().toISOString(),
  });

  return { ...graph, nodes };
}

export function removeNode(graph: Graph, nodeId: NodeId): Graph {
  if (!graph.nodes.has(nodeId)) {
    throw new Error(`Node ${nodeId} does not exist`);
  }

  const nodes = new Map(graph.nodes);
  const edges = new Map(graph.edges);

  nodes.delete(nodeId);

  // Remove all incident edges.
  for (const [edgeId, edge] of edges) {
    if (edge.source === nodeId || edge.target === nodeId) {
      edges.delete(edgeId);
    }
  }

  return { nodes, edges };
}

export function archiveNode(graph: Graph, nodeId: NodeId): Graph {
  return updateNode(graph, nodeId, { archived: true });
}

export function restoreNode(graph: Graph, nodeId: NodeId): Graph {
  return updateNode(graph, nodeId, { archived: false });
}

// Edge validation

function validateEdge(graph: Graph, edge: Edge): void {
  if (!graph.nodes.has(edge.source)) {
    throw new Error(`Source node ${edge.source} does not exist`);
  }

  if (!graph.nodes.has(edge.target)) {
    throw new Error(`Target node ${edge.target} does not exist`);
  }

  if (edge.source === edge.target) {
    throw new Error("Self-loops are not permitted");
  }
}

// Edge operations

export function addEdge(graph: Graph, edge: Edge): Graph {
  if (graph.edges.has(edge.id)) {
    throw new Error(`Edge ${edge.id} already exists`);
  }

  validateEdge(graph, edge);

  const edges = new Map(graph.edges);
  edges.set(edge.id, edge);

  return { ...graph, edges };
}

export function getEdge(graph: Graph, edgeId: EdgeId): Edge | undefined {
  return graph.edges.get(edgeId);
}

export function updateEdge(
  graph: Graph,
  edgeId: EdgeId,
  changes: Partial<Omit<Edge, "id" | "createdAt">>,
): Graph {
  const edge = graph.edges.get(edgeId);

  if (!edge) {
    throw new Error(`Edge ${edgeId} does not exist`);
  }

  const updatedEdge = {
    ...edge,
    ...changes,
  };

  validateEdge(graph, updatedEdge);

  const edges = new Map(graph.edges);
  edges.set(edgeId, updatedEdge);

  return { ...graph, edges };
}

export function removeEdge(graph: Graph, edgeId: EdgeId): Graph {
  if (!graph.edges.has(edgeId)) {
    throw new Error(`Edge ${edgeId} does not exist`);
  }

  const edges = new Map(graph.edges);
  edges.delete(edgeId);

  return { ...graph, edges };
}

// Graph queries

export function getIncomingEdges(graph: Graph, nodeId: NodeId): Edge[] {
  return Array.from(graph.edges.values()).filter(
    (edge) => edge.target === nodeId,
  );
}

export function getOutgoingEdges(graph: Graph, nodeId: NodeId): Edge[] {
  return Array.from(graph.edges.values()).filter(
    (edge) => edge.source === nodeId,
  );
}

export function getIncidentEdges(graph: Graph, nodeId: NodeId): Edge[] {
  return Array.from(graph.edges.values()).filter(
    (edge) => edge.source === nodeId || edge.target === nodeId,
  );
}

export function getPredecessors(graph: Graph, nodeId: NodeId): NodeId[] {
  return Array.from(
    new Set(getIncomingEdges(graph, nodeId).map((edge) => edge.source)),
  );
}

export function getSuccessors(graph: Graph, nodeId: NodeId): NodeId[] {
  return Array.from(
    new Set(getOutgoingEdges(graph, nodeId).map((edge) => edge.target)),
  );
}

export function getNeighbors(graph: Graph, nodeId: NodeId): NodeId[] {
  return Array.from(
    new Set([
      ...getPredecessors(graph, nodeId),
      ...getSuccessors(graph, nodeId),
    ]),
  );
}

export function reconnectEdge(
  graph: Graph,
  edgeId: EdgeId,
  source: NodeId,
  target: NodeId,
): Graph {
  const edge = graph.edges.get(edgeId);

  if (
    !edge ||
    source === target ||
    !graph.nodes.has(source) ||
    !graph.nodes.has(target)
  ) {
    return graph;
  }

  if (edge.source === source && edge.target === target) {
    return graph;
  }

  const edges = new Map(graph.edges);

  edges.set(edgeId, {
    ...edge,
    source,
    target,
  });

  return {
    ...graph,
    edges,
  };
}
