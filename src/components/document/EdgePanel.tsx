import { useState } from "react";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Edge, EdgeId } from "../../models/Edge";
import type { Node } from "../../models/Node";
import MarkdownEditor from "./MarkdownEditor";
import styles from "./DocumentPanel.module.css";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import "katex/dist/katex.min.css";

type DocumentMode = "preview" | "edit";

interface EdgePanelProps {
  edge: Edge;
  sourceNode: Node;
  targetNode: Node;
  onUpdateEdge: (
    edgeId: EdgeId,
    changes: Partial<Pick<Edge, "label" | "annotation">>,
  ) => void;
  onBeginUndoGroup: () => void;
  onEndUndoGroup: () => void;
}

export default function EdgePanel({
  edge,
  sourceNode,
  targetNode,
  onUpdateEdge,
  onBeginUndoGroup,
  onEndUndoGroup,
}: EdgePanelProps) {
  const [mode, setMode] = useState<DocumentMode>("preview");

  return (
    <section className={styles.panel}>
      <header className={styles.header}>
        <span>Relationship</span>
        {edge && (
          <div className={styles.modeControls}>
            <button
              type="button"
              aria-pressed={mode === "preview"}
              className={mode === "preview" ? styles.activeMode : undefined}
              onClick={() => setMode("preview")}
            >
              Preview
            </button>

            <button
              type="button"
              aria-pressed={mode === "edit"}
              className={mode === "edit" ? styles.activeMode : undefined}
              onClick={() => setMode("edit")}
            >
              Edit
            </button>
          </div>
        )}
      </header>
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
            onFocus={onBeginUndoGroup}
            onBlur={onEndUndoGroup}
          />
        </label>

        {!edge ? (
          <div className={styles.empty}>No node selected</div>
        ) : mode === "preview" ? (
          <article key={edge.id} className={styles.content}>
            <div className={styles.markdown}>
              <ReactMarkdown
                rehypePlugins={[rehypeRaw, rehypeKatex]}
                remarkPlugins={[remarkGfm, remarkMath]}
                components={{
                  a: ({ node, ...props }) => (
                    <a {...props} target="_blank" rel="noopener noreferrer" />
                  ),
                }}
                urlTransform={(url) => {
                  if (/^(music|itmss):\/\//i.test(url)) {
                    return url;
                  }
                  return defaultUrlTransform(url);
                }}
              >
                {edge.annotation}
              </ReactMarkdown>
            </div>
          </article>
        ) : (
          <div className={styles.markdownField}>
            <span className={styles.fieldLabel}>Annotation</span>

            <div className={styles.editorContainer}>
              <MarkdownEditor
                key={edge.id}
                value={edge.annotation ?? ""}
                onChange={(annotation) => onUpdateEdge(edge.id, { annotation })}
                onBeginUndoGroup={onBeginUndoGroup}
                onEndUndoGroup={onEndUndoGroup}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
