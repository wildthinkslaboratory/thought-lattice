import remarkGfm from "remark-gfm";
import type { Node, NodeId } from "../../models/Node";
import MarkdownEditor from "./MarkdownEditor";
import styles from "./DocumentPanel.module.css";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import rehypeRaw from "rehype-raw";
import ProjectImage from "./ProjectImage";
import type { Tag } from "../../models/Tag";
import { useEffect } from "react";

export type DocumentMode = "preview" | "edit";

type DocumentChanges = Partial<
  Pick<Node, "title" | "summary" | "content" | "tagId">
>;

interface DocumentPanelProps {
  node: Node | undefined;
  onUpdateNode: (nodeId: NodeId, changes: DocumentChanges) => void;
  onBeginUndoGroup: () => void;
  onEndUndoGroup: () => void;
  mode: DocumentMode;
  onModeChange: (mode: DocumentMode) => void;
  projectDirectory: FileSystemDirectoryHandle | null;
  tags: Tag[];
}

export default function DocumentPanel({
  node,
  onUpdateNode,
  onBeginUndoGroup,
  onEndUndoGroup,
  mode,
  onModeChange,
  projectDirectory,
  tags,
}: DocumentPanelProps) {
  // Keyboard shortcuts for switching document modes.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      // Mode switching requires a selected node.
      if (!node) {
        return;
      }

      const modifier = event.metaKey || event.ctrlKey;

      if (!modifier || !event.shiftKey || event.altKey) {
        return;
      }

      switch (event.key.toLowerCase()) {
        case "e":
          event.preventDefault();
          event.stopPropagation();
          onModeChange("edit");
          break;

        case "p":
          event.preventDefault();
          event.stopPropagation();
          onEndUndoGroup();
          onModeChange("preview");
          break;

        case "m":
          event.preventDefault();
          event.stopPropagation();

          if (event.repeat) {
            break;
          }

          if (mode === "edit") {
            onEndUndoGroup();
            onModeChange("preview");
          } else {
            onModeChange("edit");
          }
          break;
      }
    }

    window.addEventListener("keydown", handleKeyDown, true);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [node, onModeChange, onEndUndoGroup]);

  return (
    <section className={styles.panel}>
      <header className={styles.header}>
        <span>Document</span>

        {node && (
          <div className={styles.modeControls}>
            <button
              type="button"
              title="Preview (⌘⇧P)"
              aria-pressed={mode === "preview"}
              className={mode === "preview" ? styles.activeMode : undefined}
              onClick={() => {
                onEndUndoGroup();
                onModeChange("preview");
              }}
            >
              Preview
            </button>

            <button
              type="button"
              title="Edit (⌘⇧E)"
              aria-pressed={mode === "edit"}
              className={mode === "edit" ? styles.activeMode : undefined}
              onClick={() => onModeChange("edit")}
            >
              Edit
            </button>
          </div>
        )}
      </header>

      {!node ? (
        <div className={styles.empty}>No node selected</div>
      ) : mode === "preview" ? (
        <article key={node.id} className={styles.content}>
          <h1 className={styles.title}>{node.title}</h1>

          <p className={styles.summary}>{node.summary}</p>

          <div className={styles.markdown}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[rehypeRaw, rehypeKatex]}
              components={{
                a: ({ node, ...props }) => (
                  <a {...props} target="_blank" rel="noopener noreferrer" />
                ),
                img: ({ node, ...props }) => (
                  <ProjectImage
                    {...props}
                    projectDirectory={projectDirectory}
                  />
                ),
              }}
              urlTransform={(url) => {
                if (/^(music|itmss):\/\//i.test(url)) {
                  return url;
                }
                return defaultUrlTransform(url);
              }}
            >
              {node.content}
            </ReactMarkdown>
          </div>
        </article>
      ) : (
        <div key={node.id} className={styles.editor}>
          <label className={styles.field}>
            <span>Title</span>

            <input
              type="text"
              value={node.title}
              onChange={(event) =>
                onUpdateNode(node.id, {
                  title: event.target.value,
                })
              }
              onFocus={onBeginUndoGroup}
              onBlur={onEndUndoGroup}
            />
          </label>

          <label className={styles.field}>
            <span>Summary</span>

            <textarea
              value={node.summary}
              rows={2}
              onChange={(event) =>
                onUpdateNode(node.id, {
                  summary: event.target.value,
                })
              }
              onFocus={onBeginUndoGroup}
              onBlur={onEndUndoGroup}
            />
          </label>

          <div className={styles.tagSelector}>
            <label htmlFor="node-tag">Tag:</label>

            <select
              id="node-tag"
              value={node.tagId ?? ""}
              onChange={(event) => {
                onEndUndoGroup();

                onUpdateNode(node.id, {
                  tagId: event.target.value || null,
                });
              }}
            >
              <option value="">No tag</option>

              {tags.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  {tag.name}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.markdownField}>
            <span className={styles.fieldLabel}>Markdown</span>

            <div className={styles.editorContainer}>
              <MarkdownEditor
                value={node.content}
                onChange={(content) =>
                  onUpdateNode(node.id, {
                    content,
                  })
                }
                onBeginUndoGroup={onBeginUndoGroup}
                onEndUndoGroup={onEndUndoGroup}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
