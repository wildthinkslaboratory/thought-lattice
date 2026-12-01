import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import type { ProjectMetadata } from "../../models/Project";

import styles from "./ProjectPropertiesDialog.module.css";

interface ProjectPropertiesDialogProps {
  metadata: ProjectMetadata;
  onApply: (changes: Pick<ProjectMetadata, "name" | "description">) => void;
  onClose: () => void;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString();
}

export default function ProjectPropertiesDialog({
  metadata,
  onApply,
  onClose,
}: ProjectPropertiesDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [name, setName] = useState(metadata.name);
  const [description, setDescription] = useState(metadata.description);

  const isValid = name.trim().length > 0;

  const hasChanges =
    name.trim() !== metadata.name || description !== metadata.description;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    dialog.showModal();

    return () => {
      dialog.close();
    };
  }, []);

  function handleApply(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    if (!isValid || !hasChanges) {
      return;
    }

    onApply({
      name: name.trim(),
      description,
    });

    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="project-properties-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <form className={styles.form} onSubmit={handleApply}>
        <header className={styles.header}>
          <h2 id="project-properties-title">Project Properties</h2>

          <button
            type="button"
            className={styles.closeButton}
            aria-label="Close dialog"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className={styles.body}>
          <label className={styles.field}>
            <span>Project name</span>

            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>

          <label className={styles.field}>
            <span>Description</span>

            <textarea
              value={description}
              rows={6}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>

          <dl className={styles.metadata}>
            <dt>Created</dt>
            <dd>{formatDate(metadata.createdAt)}</dd>

            <dt>Last modified</dt>
            <dd>{formatDate(metadata.updatedAt)}</dd>
          </dl>
        </div>

        <footer className={styles.footer}>
          <button type="button" onClick={onClose}>
            Cancel
          </button>

          <button
            type="submit"
            className={styles.applyButton}
            disabled={!isValid || !hasChanges}
          >
            Apply
          </button>
        </footer>
      </form>
    </dialog>
  );
}
