import { useState, useRef } from "react";

import type { Project } from "../models/Project";
import type { ProjectSession } from "../models/ProjectSession";

import { selectDirectory } from "../storage/fileSystem";

import {
  createProject,
  loadProject,
  saveProject,
} from "../storage/projectStorage";

export function useProject() {
  const [session, setSession] = useState<ProjectSession | null>(null);

  const [isDirty, setIsDirty] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const operationInProgress = useRef(false);

  function canAbandonProject(): boolean {
    if (!isDirty) {
      return true;
    }

    return window.confirm("This project has unsaved changes. Discard them?");
  }

  function beginOperation(): boolean {
    if (operationInProgress.current) {
      return false;
    }

    operationInProgress.current = true;

    setIsBusy(true);
    setError(null);

    return true;
  }

  function endOperation(): void {
    operationInProgress.current = false;
    setIsBusy(false);
  }

  function reportError(error: unknown): void {
    setError(error instanceof Error ? error.message : String(error));
  }

  async function newProject(): Promise<boolean> {
    if (operationInProgress.current || !canAbandonProject()) {
      return false;
    }

    if (!beginOperation()) {
      return false;
    }

    try {
      const directory = await selectDirectory();

      if (!directory) {
        return false;
      }

      const newSession = await createProject(directory, directory.name);

      setSession(newSession);
      setIsDirty(false);

      return true;
    } catch (error) {
      reportError(error);
      return false;
    } finally {
      endOperation();
    }
  }

  async function openProject(): Promise<boolean> {
    if (operationInProgress.current || !canAbandonProject()) {
      return false;
    }

    if (!beginOperation()) {
      return false;
    }

    try {
      const directory = await selectDirectory();

      if (!directory) {
        return false;
      }

      const loadedSession = await loadProject(directory);

      setSession(loadedSession);
      setIsDirty(false);

      return true;
    } catch (error) {
      reportError(error);
      return false;
    } finally {
      endOperation();
    }
  }

  async function save(): Promise<boolean> {
    if (!session || !beginOperation()) {
      return false;
    }

    try {
      const savedSession = await saveProject(session);

      setSession(savedSession);
      setIsDirty(false);

      return true;
    } catch (error) {
      reportError(error);
      return false;
    } finally {
      endOperation();
    }
  }

  function updateProject(update: (project: Project) => Project): void {
    if (!session || operationInProgress.current) {
      return;
    }

    setSession((previous) =>
      previous
        ? {
            ...previous,
            project: update(previous.project),
          }
        : previous,
    );

    setIsDirty(true);
  }

  function clearError(): void {
    setError(null);
  }

  return {
    project: session?.project ?? null,
    directory: session?.directory ?? null,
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
