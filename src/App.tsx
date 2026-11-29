import { useState } from "react";

import MainToolbar from "./components/navigation/MainToolbar";
import GraphPanel from "./components/graph/GraphPanel";
import DocumentPanel from "./components/document/DocumentPanel";
import EdgePanel from "./components/document/EdgePanel";

import type { Graph } from "./models/Graph";
import type { Node, NodeId } from "./models/Node";
import type { Edge, EdgeId } from "./models/Edge";
import type { Position } from "./models/Position";
import type { Selection } from "./models/Selection";

import { createNode, createEdge } from "./models/factories";

import {
  addNode,
  addEdge,
  updateNode,
  updateEdge,
  removeNode,
  removeEdge,
} from "./graph/operations";

import { getNewNodePosition } from "./layout/placement";

import { createSampleGraph } from "./data/sampleGraph";
import { createSamplePositions } from "./data/samplePositions";

import "./App.css";

function App() {
  const [graph, setGraph] = useState<Graph>(createSampleGraph);

  const [positions, setPositions] = useState<ReadonlyMap<NodeId, Position>>(
    createSamplePositions,
  );

  const [selection, setSelection] = useState<Selection>(null);

  const selectedNode =
    selection?.type === "node" ? graph.nodes.get(selection.id) : undefined;

  const selectedEdge =
    selection?.type === "edge" ? graph.edges.get(selection.id) : undefined;

  const sourceNode = selectedEdge
    ? graph.nodes.get(selectedEdge.source)
    : undefined;

  const targetNode = selectedEdge
    ? graph.nodes.get(selectedEdge.target)
    : undefined;

  function handleDeleteSelection() {
    if (!selection) {
      return;
    }

    if (selection.type === "node") {
      const nodeId = selection.id;
      const node = graph.nodes.get(nodeId);

      if (!node) {
        return;
      }

      const confirmed = window.confirm(
        `Delete "${node.title}" and all its connected edges?`,
      );

      if (!confirmed) {
        return;
      }

      setGraph((currentGraph) => removeNode(currentGraph, nodeId));

      setPositions((currentPositions) => {
        const newPositions = new Map(currentPositions);
        newPositions.delete(nodeId);
        return newPositions;
      });
    } else {
      const edgeId = selection.id;

      if (!graph.edges.has(edgeId)) {
        return;
      }

      setGraph((currentGraph) => removeEdge(currentGraph, edgeId));
    }

    setSelection(null);
  }

  function handleUpdateNode(
    nodeId: NodeId,
    changes: Partial<Pick<Node, "title" | "summary" | "content">>,
  ) {
    setGraph((currentGraph) => updateNode(currentGraph, nodeId, changes));
  }

  function handleUpdateEdge(
    edgeId: EdgeId,
    changes: Partial<Pick<Edge, "label" | "annotation">>,
  ) {
    setGraph((currentGraph) => updateEdge(currentGraph, edgeId, changes));
  }

  function handleCreateNode() {
    const node = createNode();

    setGraph((currentGraph) => addNode(currentGraph, node));

    setPositions((currentPositions) => {
      const newPositions = new Map(currentPositions);

      newPositions.set(node.id, getNewNodePosition(currentPositions));

      return newPositions;
    });

    setSelection({
      type: "node",
      id: node.id,
    });
  }

  function handleCreateEdge(source: NodeId, target: NodeId) {
    if (source === target) {
      return;
    }

    const edge = createEdge(source, target);

    setGraph((currentGraph) => addEdge(currentGraph, edge));

    setSelection({
      type: "edge",
      id: edge.id,
    });
  }

  function handleMoveNode(nodeId: NodeId, position: Position) {
    setPositions((currentPositions) => {
      const newPositions = new Map(currentPositions);

      newPositions.set(nodeId, position);

      return newPositions;
    });
  }

  return (
    <div className="app">
      <MainToolbar />

      <main className="workspace">
        <GraphPanel
          graph={graph}
          positions={positions}
          selection={selection}
          onSelect={setSelection}
          onCreateNode={handleCreateNode}
          onCreateEdge={handleCreateEdge}
          onMoveNode={handleMoveNode}
          onDeleteSelection={handleDeleteSelection}
        />

        <div className="panel-divider" />

        {selectedEdge && sourceNode && targetNode ? (
          <EdgePanel
            edge={selectedEdge}
            sourceNode={sourceNode}
            targetNode={targetNode}
            onUpdateEdge={handleUpdateEdge}
          />
        ) : (
          <DocumentPanel node={selectedNode} onUpdateNode={handleUpdateNode} />
        )}
      </main>
    </div>
  );
}

export default App;
