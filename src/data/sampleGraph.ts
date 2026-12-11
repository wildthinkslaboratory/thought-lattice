import type { Graph } from "../models/Graph";
import type { Node } from "../models/Node";
import type { Edge } from "../models/Edge";

import { createGraph, addNode, addEdge } from "../graph/operations";

export function createSampleGraph(): Graph {
  const timestamp = "2026-01-01T00:00:00.000Z";

  const nodes: Node[] = [
    {
      id: "observation-1",
      title: "Observation 1",
      summary: "Position error increases over time.",
      content: `
## Observation

The robot gradually deviates from its desired position.

The error is small initially but increases during operation.

## Questions

- Is the error caused by inaccurate measurements?
- Is the controller responding too slowly?
            `.trim(),
      createdAt: timestamp,
      updatedAt: timestamp,
      archived: false,
      tagId: null,
    },
    {
      id: "observation-2",
      title: "Observation 2",
      summary: "Position error varies with speed.",
      content: `
## Observation

Position error appears to increase as the robot moves faster.

| Speed | Position error |
| --- | --- |
| 0.5 m/s | 0.02 m |
| 1.0 m/s | 0.05 m |
| 2.0 m/s | 0.12 m |

This suggests that the error may depend on the dynamics
of the system.
            `.trim(),
      createdAt: timestamp,
      updatedAt: timestamp,
      archived: false,
      tagId: null,
    },
    {
      id: "hypothesis-a",
      title: "Hypothesis A",
      summary: "Sensor noise causes position error.",
      content: `
## Hypothesis

Noise in the position measurements causes inaccurate
control commands.

## Prediction

Reducing sensor noise should reduce position error.

## Proposed experiment

Apply a low-pass filter to the sensor measurements
and compare the resulting position error.
            `.trim(),
      createdAt: timestamp,
      updatedAt: timestamp,
      archived: false,
      tagId: null,
    },
    {
      id: "hypothesis-b",
      title: "Hypothesis B",
      summary: "Control latency causes position error.",
      content: `
## Hypothesis

The controller acts on measurements that no longer
accurately represent the current state of the robot.

## Prediction

Position error should increase with both velocity
and control latency.

Compensating for the delay should improve performance.
            `.trim(),
      createdAt: timestamp,
      updatedAt: timestamp,
      archived: false,
      tagId: null,
    },
    {
      id: "experiment-1",
      title: "Experiment 1",
      summary: "Reducing sensor noise does not help.",
      content: `
## Method

Apply a low-pass filter to the position measurements.

## Results

- Measurement noise decreased.
- Position error did not decrease.
- The filter introduced additional latency.

## Interpretation

Sensor noise alone does not explain the observed error.
            `.trim(),
      createdAt: timestamp,
      updatedAt: timestamp,
      archived: false,
      tagId: null,
    },
    {
      id: "experiment-2",
      title: "Experiment 2",
      summary: "Delay compensation reduces position error.",
      content: `
## Method

Predict the current state from delayed measurements
using a model of the system dynamics.

## Results

| Controller | Position error |
| --- | --- |
| Original | 0.12 m |
| Delay compensated | 0.03 m |

## Interpretation

The results support the control latency hypothesis.
            `.trim(),
      createdAt: timestamp,
      updatedAt: timestamp,
      archived: false,
      tagId: null,
    },
    {
      id: "conclusion-1",
      title: "Conclusion",
      summary: "Control latency is a likely cause of error.",
      content: `
## Conclusion

The experimental results suggest that control latency
is a significant contributor to position error.

The sensor noise hypothesis is not supported by the
initial experiment, although sensor noise may still
contribute to the error.

## Further work

- [ ] Measure latency directly.
- [ ] Test additional operating speeds.
- [ ] Improve the prediction model.
            `.trim(),
      createdAt: timestamp,
      updatedAt: timestamp,
      archived: false,
      tagId: null,
    },
  ];

  const edges: Edge[] = [
    {
      id: "edge-1",
      source: "observation-1",
      target: "hypothesis-a",
      label: "motivates",
      createdAt: timestamp,
    },
    {
      id: "edge-2",
      source: "observation-1",
      target: "hypothesis-b",
      label: "motivates",
      createdAt: timestamp,
    },
    {
      id: "edge-3",
      source: "observation-2",
      target: "hypothesis-b",
      label: "supports",
      createdAt: timestamp,
    },
    {
      id: "edge-4",
      source: "hypothesis-a",
      target: "experiment-1",
      label: "motivates",
      createdAt: timestamp,
    },
    {
      id: "edge-5",
      source: "hypothesis-b",
      target: "experiment-2",
      label: "motivates",
      createdAt: timestamp,
    },
    {
      id: "edge-6",
      source: "experiment-1",
      target: "conclusion-1",
      label: "informs",
      createdAt: timestamp,
    },
    {
      id: "edge-7",
      source: "experiment-2",
      target: "conclusion-1",
      label: "supports",
      createdAt: timestamp,
    },
  ];

  let graph = createGraph();

  for (const node of nodes) {
    graph = addNode(graph, node);
  }

  for (const edge of edges) {
    graph = addEdge(graph, edge);
  }

  return graph;
}
