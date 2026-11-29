import { useState } from "react";

import styles from "./MainToolbar.module.css";

interface MainToolbarProps {
  projectName: string | null;
  isDirty: boolean;
  isBusy: boolean;

  onNewProject: () => void;
  onOpenProject: () => void;
  onSaveProject: () => void;
}

export default function MainToolbar({
  projectName,
  isDirty,
  isBusy,
  onNewProject,
  onOpenProject,
  onSaveProject,
}: MainToolbarProps) {
  const [fileMenuOpen, setFileMenuOpen] = useState(false);

  function execute(action: () => void) {
    setFileMenuOpen(false);
    action();
  }

  return (
    <header className={styles.toolbar}>
      <span className={styles.appTitle}>Thought Lattice</span>

      <nav className={styles.menu}>
        <div className={styles.menuContainer}>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => setFileMenuOpen(!fileMenuOpen)}
          >
            File
          </button>

          {fileMenuOpen && (
            <div className={styles.dropdown}>
              <button type="button" onClick={() => execute(onNewProject)}>
                New Project
              </button>

              <button type="button" onClick={() => execute(onOpenProject)}>
                Open Project
              </button>

              <hr />

              <button
                type="button"
                disabled={!projectName || !isDirty}
                onClick={() => execute(onSaveProject)}
              >
                Save Project
              </button>
            </div>
          )}
        </div>

        <button type="button">Edit</button>
        <button type="button">View</button>
      </nav>

      <span className={styles.projectName}>
        {projectName ?? "No project open"}
        {isDirty && " *"}
      </span>

      <span className={styles.status}>
        {isBusy
          ? "Working..."
          : projectName
            ? isDirty
              ? "Unsaved changes"
              : "Saved"
            : ""}
      </span>
    </header>
  );
}
