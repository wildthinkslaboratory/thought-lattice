import type { Edge, EdgeId } from "../../models/Edge";
import type { Node } from "../../models/Node";

import MarkdownEditor from "./MarkdownEditor";

import styles from "./DocumentPanel.module.css";

interface EdgePanelProps {
  edge: Edge;
  sourceNode: Node;
  targetNode: Node;
  onUpdateEdge: (
    edgeId: EdgeId,
    changes: Partial<Pick<Edge, "label" | "annotation">>,
  ) => void;
}

export default function EdgePanel({
  edge,
  sourceNode,
  targetNode,
  onUpdateEdge,
}: EdgePanelProps) {
  return (
    <section className={styles.panel}>
      <header className={styles.header}>Relationship</header>

      <div className={styles.editor}>
        <div className={styles.relationship}>
          <div className={styles.endpoint}>
            <span className={styles.fieldLabel}>Source</span>
            <strong>{sourceNode.title}</strong>
          </div>

          <div className={styles.direction}>↓</div>

          <div className={styles.endpoint}>
            <span className={styles.fieldLabel}>Target</span>
            <strong>{targetNode.title}</strong>
          </div>
        </div>

        <label className={styles.field}>
          <span>Label</span>

          <input
            type="text"
            value={edge.label ?? ""}
            placeholder="Describe the relationship"
            onChange={(event) =>
              onUpdateEdge(edge.id, {
                label: event.target.value,
              })
            }
          />
        </label>

        <div className={styles.markdownField}>
          <span className={styles.fieldLabel}>Annotation</span>

          <div className={styles.editorContainer}>
            <MarkdownEditor
              key={edge.id}
              value={edge.annotation ?? ""}
              onChange={(annotation) => onUpdateEdge(edge.id, { annotation })}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
