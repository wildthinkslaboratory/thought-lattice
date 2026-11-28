import { useState } from "react";

import MainToolbar from "./components/navigation/MainToolbar";
import GraphPanel from "./components/graph/GraphPanel";
import DocumentPanel from "./components/document/DocumentPanel";

import type { Graph } from "./models/Graph";
import type { NodeId } from "./models/Node";

import { createSampleGraph } from "./data/sampleGraph";
import { createSamplePositions } from "./data/samplePositions";

import "./App.css";

function App() {
  const [graph] = useState<Graph>(createSampleGraph);
  const [positions] = useState(createSamplePositions);

  const [selectedNodeId, setSelectedNodeId] = useState<NodeId | null>(null);

  const selectedNode =
    selectedNodeId === null ? undefined : graph.nodes.get(selectedNodeId);

  return (
    <div className="app">
      <MainToolbar />

      <main className="workspace">
        <GraphPanel
          graph={graph}
          positions={positions}
          selectedNodeId={selectedNodeId}
          onSelectNode={setSelectedNodeId}
        />

        <div className="panel-divider" />

        <DocumentPanel node={selectedNode} />
      </main>
    </div>
  );
}

export default App;
