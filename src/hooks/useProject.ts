import { useState, useRef, useMemo } from "react";

import type { Project } from "../models/Project";
import type { ProjectState } from "../models/ProjectState";

import { selectDirectory } from "../storage/fileSystem";

import {
  createProject,
  loadProject,
  saveProject,
} from "../storage/projectStorage";

import { canUndo, canRedo } from "../history/operations";

import {
  createProjectState,
  getProjectSession,
  updateProjectState,
  undoProjectState,
  redoProjectState,
  acceptSavedSession,
  isProjectDirty,
  beginUndoGroup,
  endUndoGroup,
} from "../history/projectHistory";

export function useProject() {
  const [state, setState] = useState<ProjectState | null>(null);

  const [isBusy, setIsBusy] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const operationInProgress = useRef(false);

  const project = state?.history.present ?? null;

  const directory = state?.session.directory ?? null;

  const isDirty = useMemo(
    () => state !== null && isProjectDirty(state),
    [state],
  );

  const undoAvailable = state !== null && canUndo(state.history);

  const redoAvailable = state !== null && canRedo(state.history);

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

      const session = await createProject(directory, directory.name);

      setState(createProjectState(session));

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

      const session = await loadProject(directory);

      setState(createProjectState(session));

      return true;
    } catch (error) {
      reportError(error);
      return false;
    } finally {
      endOperation();
    }
  }

  function closeProject(): boolean {
    if (!state || operationInProgress.current || !canAbandonProject()) {
      return false;
    }

    setState(null);
    setError(null);

    return true;
  }

  async function save(): Promise<boolean> {
    if (!state || !beginOperation()) {
      return false;
    }

    try {
      const session = getProjectSession(state);

      const savedSession = await saveProject(session);

      setState((previous) =>
        previous ? acceptSavedSession(previous, savedSession) : previous,
      );

      return true;
    } catch (error) {
      reportError(error);
      return false;
    } finally {
      endOperation();
    }
  }

  function beginGroup(): void {
    if (operationInProgress.current) {
      return;
    }

    setState((previous) => (previous ? beginUndoGroup(previous) : previous));
  }

  function endGroup(): void {
    setState((previous) => (previous ? endUndoGroup(previous) : previous));
  }

  function updateProject(update: (project: Project) => Project): void {
    if (operationInProgress.current) {
      return;
    }

    setState((previous) =>
      previous ? updateProjectState(previous, update) : previous,
    );
  }

  function undo(): void {
    if (operationInProgress.current) {
      return;
    }

    setState((previous) => (previous ? undoProjectState(previous) : previous));
  }

  function redo(): void {
    if (operationInProgress.current) {
      return;
    }

    setState((previous) => (previous ? redoProjectState(previous) : previous));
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
    closeProject,
    save,
    updateProject,
    beginGroup,
    endGroup,
    clearError,
    undo,
    redo,
    canUndo: undoAvailable,
    canRedo: redoAvailable,
  };
}
