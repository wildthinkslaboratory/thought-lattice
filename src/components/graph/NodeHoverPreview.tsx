import type { NodeDetailLevel } from "../../models/GraphViewSettings";

import styles from "./NodeHoverPreview.module.css";

interface NodeHoverPreviewProps {
  title: string;
  summary: string;
  detailLevel: NodeDetailLevel;
  x: number;
  y: number;
}

export default function NodeHoverPreview({
  title,
  summary,
  detailLevel,
  x,
  y,
}: NodeHoverPreviewProps) {
  if (detailLevel === "expanded") {
    return null;
  }

  if (detailLevel === "compact" && !summary) {
    return null;
  }

  return (
    <div className={styles.preview} style={{ left: x, top: y }} role="tooltip">
      {detailLevel === "structural" && (
        <div className={styles.title}>{title || "Untitled"}</div>
      )}

      {summary && <div className={styles.summary}>{summary}</div>}
    </div>
  );
}
