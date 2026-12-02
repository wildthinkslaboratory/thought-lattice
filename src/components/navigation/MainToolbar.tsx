import styles from "./MainToolbar.module.css";
import { shortcuts, shortcutLabel } from "../../commands/shortcuts";
import { useState, useRef, useEffect } from "react";

interface MainToolbarProps {
  projectName: string | null;
  isDirty: boolean;
  isBusy: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onNewProject: () => void;
  onOpenProject: () => void;
  onCloseProject: () => void;
  onSaveProject: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onProjectProperties: () => void;
}

export default function MainToolbar({
  projectName,
  isDirty,
  isBusy,
  canUndo,
  canRedo,
  onNewProject,
  onOpenProject,
  onCloseProject,
  onSaveProject,
  onUndo,
  onRedo,
  onProjectProperties,
}: MainToolbarProps) {
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const [editMenuOpen, setEditMenuOpen] = useState(false);
  const menuRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent): void {
      if (
        menuRef.current &&
        event.target instanceof Node &&
        !menuRef.current.contains(event.target)
      ) {
        setFileMenuOpen(false);
        setEditMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  function execute(action: () => void): void {
    setFileMenuOpen(false);
    setEditMenuOpen(false);

    action();
  }

  return (
    <header className={styles.toolbar}>
      <span className={styles.appTitle}>Thought Lattice</span>

      <nav ref={menuRef} className={styles.menu}>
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
                <span>New Project</span>
                <span className={styles.shortcut}>
                  {shortcutLabel(shortcuts.newProject)}
                </span>
              </button>

              <button type="button" onClick={() => execute(onOpenProject)}>
                <span>Open Project</span>
                <span className={styles.shortcut}>
                  {shortcutLabel(shortcuts.openProject)}
                </span>
              </button>

              <hr />

              <button
                type="button"
                disabled={!projectName || (!isBusy && !isDirty)}
                onClick={() => execute(onSaveProject)}
              >
                <span>Save Project</span>
                <span className={styles.shortcut}>
                  {shortcutLabel(shortcuts.saveProject)}
                </span>
              </button>

              <button
                type="button"
                disabled={projectName === null || isBusy}
                onClick={() => execute(onCloseProject)}
              >
                <span>Close Project</span>
              </button>

              <hr />

              <button
                type="button"
                disabled={!projectName || isBusy}
                onClick={() => execute(onProjectProperties)}
              >
                Project Properties…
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
                type="button"
                disabled={!canUndo || isBusy}
                onClick={() => execute(onUndo)}
              >
                <span>Undo</span>
                <span className={styles.shortcut}>
                  {shortcutLabel(shortcuts.undo)}
                </span>
              </button>

              <button
                type="button"
                disabled={!canRedo || isBusy}
                onClick={() => execute(onRedo)}
              >
                <span>Redo</span>
                <span className={styles.shortcut}>
                  {shortcutLabel(shortcuts.redo)}
                </span>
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
