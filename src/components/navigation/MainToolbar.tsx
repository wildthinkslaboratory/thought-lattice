import { useState } from "react";

import styles from "./MainToolbar.module.css";

interface MainToolbarProps {
  projectName: string | null;
  isDirty: boolean;
  isBusy: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onNewProject: () => void;
  onOpenProject: () => void;
  onSaveProject: () => void;
  onUndo: () => void;
  onRedo: () => void;
}

export default function MainToolbar({
  projectName,
  isDirty,
  isBusy,
  canUndo,
  canRedo,
  onNewProject,
  onOpenProject,
  onSaveProject,
  onUndo,
  onRedo,
}: MainToolbarProps) {
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const [editMenuOpen, setEditMenuOpen] = useState(false);

  function execute(action: () => void): void {
    setFileMenuOpen(false);
    setEditMenuOpen(false);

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
            onClick={() => {
              setEditMenuOpen(false);
              setFileMenuOpen((open) => !open);
            }}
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

        <div className={styles.menuContainer}>
          <button
            className={styles.menuButton}
            disabled={isBusy}
            onClick={() => {
              setFileMenuOpen(false);
              setEditMenuOpen((open) => !open);
            }}
          >
            Edit
          </button>

          {editMenuOpen && (
            <div className={styles.dropdown}>
              <button
                disabled={!canUndo || isBusy}
                onClick={() => execute(onUndo)}
              >
                Undo
              </button>

              <button
                disabled={!canRedo || isBusy}
                onClick={() => execute(onRedo)}
              >
                Redo
              </button>
            </div>
          )}
        </div>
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
