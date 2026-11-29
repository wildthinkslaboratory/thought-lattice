import { useState } from "react";
import type { Project } from "../models/Project";
import { selectDirectory } from "../storage/fileSystem";
import {
  createProject,
  loadProject,
  saveProject,
} from "../storage/projectStorage";

export function useProject() {
  const [project, setProject] = useState<Project | null>(null);
  const [directory, setDirectory] = useState<FileSystemDirectoryHandle | null>(
    null,
  );

  const [isDirty, setIsDirty] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function canAbandonProject(): boolean {
    if (!isDirty) {
      return true;
    }

    return window.confirm("This project has unsaved changes. Discard them?");
  }

  async function newProject(): Promise<boolean> {
    if (isBusy || !canAbandonProject()) {
      return false;
    }

    setIsBusy(true);
    setError(null);

    try {
      const selectedDirectory = await selectDirectory();

      if (!selectedDirectory) {
        return false;
      }

      const newProject = await createProject(
        selectedDirectory,
        selectedDirectory.name,
      );

      setProject(newProject);
      setDirectory(selectedDirectory);
      setIsDirty(false);

      return true;
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));

      return false;
    } finally {
      setIsBusy(false);
    }
  }

  async function openProject(): Promise<boolean> {
    if (isBusy || !canAbandonProject()) {
      return false;
    }

    setIsBusy(true);
    setError(null);

    try {
      const selectedDirectory = await selectDirectory();

      if (!selectedDirectory) {
        return false;
      }

      const loadedProject = await loadProject(selectedDirectory);

      setProject(loadedProject);
      setDirectory(selectedDirectory);
      setIsDirty(false);

      return true;
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));

      return false;
    } finally {
      setIsBusy(false);
    }
  }

  async function save(): Promise<boolean> {
    if (!project || !directory || isBusy) {
      return false;
    }

    setIsBusy(true);
    setError(null);

    try {
      const savedProject = await saveProject(directory, project);

      setProject(savedProject);
      setIsDirty(false);

      return true;
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));

      return false;
    } finally {
      setIsBusy(false);
    }
  }

  function updateProject(update: (project: Project) => Project): void {
    if (!project || isBusy) {
      return;
    }

    setProject((previous) => (previous ? update(previous) : previous));

    setIsDirty(true);
  }

  function clearError(): void {
    setError(null);
  }

  return {
    project,
    directory,
    isDirty,
    isBusy,
    error,
    newProject,
    openProject,
    save,
    updateProject,
    clearError,
  };
}
