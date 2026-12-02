import { Handle, Position as HandlePosition } from "@xyflow/react";

import type { NodeProps } from "@xyflow/react";
import type { GraphFlowNode } from "./flowAdapter";

import styles from "./LatticeNode.module.css";

export default function LatticeNode({
  data,
  selected,
}: NodeProps<GraphFlowNode>) {
  const className = [
    styles.node,
    styles[data.detailLevel],
    selected ? styles.selected : "",
    data.archived ? styles.archived : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className} aria-label={data.label || "Untitled"}>
      <Handle type="target" position={HandlePosition.Top} />

      {data.detailLevel !== "structural" && (
        <div className={styles.title}>{data.label || "Untitled"}</div>
      )}

      {data.detailLevel === "expanded" && data.summary && (
        <div className={styles.summary}>{data.summary}</div>
      )}

      <Handle type="source" position={HandlePosition.Bottom} />
    </div>
  );
}
