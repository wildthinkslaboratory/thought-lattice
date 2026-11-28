import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import type { Node } from "../../models/Node";

import styles from "./DocumentPanel.module.css";

interface DocumentPanelProps {
  node: Node | undefined;
}

export default function DocumentPanel({ node }: DocumentPanelProps) {
  return (
    <section className={styles.panel}>
      <header className={styles.header}>Document</header>

      {node ? (
        <article className={styles.content}>
          <h1 className={styles.title}>{node.title}</h1>

          <p className={styles.summary}>{node.summary}</p>

          <div className={styles.markdown}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {node.content}
            </ReactMarkdown>
          </div>
        </article>
      ) : (
        <div className={styles.empty}>No node selected</div>
      )}
    </section>
  );
}
