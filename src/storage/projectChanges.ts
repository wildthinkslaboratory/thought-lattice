import type { Project } from "../models/Project";
import type { Node, NodeId } from "../models/Node";
import type { Edge } from "../models/Edge";
import type { Position } from "../models/Position";
import type { ProjectChanges } from "../models/ProjectChanges";

function nodesEqual(a: Node, b: Node): boolean {
  return (
    a === b ||
    (a.id === b.id &&
      a.title === b.title &&
      a.summary === b.summary &&
      a.content === b.content &&
      a.createdAt === b.createdAt &&
      a.updatedAt === b.updatedAt &&
      a.archived === b.archived)
  );
}

function edgesEqual(a: Edge, b: Edge): boolean {
  return (
    a === b ||
    (a.id === b.id &&
      a.source === b.source &&
      a.target === b.target &&
      a.label === b.label &&
      a.annotation === b.annotation &&
      a.createdAt === b.createdAt)
  );
}

function positionsEqual(a: Position, b: Position): boolean {
  return a === b || (a.x === b.x && a.y === b.y);
}

function mapsEqual<K, V>(
  a: ReadonlyMap<K, V>,
  b: ReadonlyMap<K, V>,
  valuesEqual: (a: V, b: V) => boolean,
): boolean {
  if (a === b) {
    return true;
  }

  if (a.size !== b.size) {
    return false;
  }

  for (const [key, value] of a) {
    const other = b.get(key);

    if (other === undefined || !valuesEqual(value, other)) {
      return false;
    }
  }

  return true;
}

export function compareProjects(
  previous: Project,
  current: Project,
): ProjectChanges {
  const addedNodes: NodeId[] = [];
  const modifiedNodes: NodeId[] = [];
  const removedNodes: NodeId[] = [];

  const oldNodes = previous.graph.nodes;
  const newNodes = current.graph.nodes;

  if (oldNodes !== newNodes) {
    for (const [id, node] of newNodes) {
      const previousNode = oldNodes.get(id);

      if (!previousNode) {
        addedNodes.push(id);
      } else if (!nodesEqual(previousNode, node)) {
        modifiedNodes.push(id);
      }
    }

    for (const id of oldNodes.keys()) {
      if (!newNodes.has(id)) {
        removedNodes.push(id);
      }
    }
  }

  const graphChanged = !mapsEqual(
    previous.graph.edges,
    current.graph.edges,
    edgesEqual,
  );

  const layoutChanged = !mapsEqual(
    previous.positions,
    current.positions,
    positionsEqual,
  );

  const metadataChanged =
    previous.metadata.id !== current.metadata.id ||
    previous.metadata.name !== current.metadata.name ||
    previous.metadata.description !== current.metadata.description ||
    previous.metadata.createdAt !== current.metadata.createdAt ||
    previous.metadata.updatedAt !== current.metadata.updatedAt;

  const graphViewSettingsChanged =
    previous.graphViewSettings.nodeDetailLevel !==
    current.graphViewSettings.nodeDetailLevel;

  return {
    addedNodes,
    modifiedNodes,
    removedNodes,
    graphChanged,
    layoutChanged,
    metadataChanged,
    graphViewSettingsChanged,
  };
}

export function hasProjectChanges(changes: ProjectChanges): boolean {
  return (
    changes.addedNodes.length > 0 ||
    changes.modifiedNodes.length > 0 ||
    changes.removedNodes.length > 0 ||
    changes.graphChanged ||
    changes.layoutChanged ||
    changes.metadataChanged ||
    changes.graphViewSettingsChanged
  );
}
