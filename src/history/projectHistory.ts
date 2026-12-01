import type { Project } from "../models/Project";
import type { ProjectSession } from "../models/ProjectSession";
import type { ProjectState } from "../models/ProjectState";

import {
  createHistory,
  pushHistory,
  replacePresent,
  undo,
  redo,
} from "./operations";

import { compareProjects, hasProjectChanges } from "../storage/projectChanges";

export function createProjectState(session: ProjectSession): ProjectState {
  const { project, ...sessionData } = session;

  return {
    session: sessionData,
    history: createHistory(project),
    undoGroupStatus: "inactive",
  };
}

// turn the project state back into a project session (without the history)
export function getProjectSession(state: ProjectState): ProjectSession {
  return {
    ...state.session,
    project: state.history.present,
  };
}

export function updateProjectState(
  state: ProjectState,
  update: (project: Project) => Project,
): ProjectState {
  const project = update(state.history.present);

  const history =
    state.undoGroupStatus === "updating"
      ? replacePresent(state.history, project)
      : pushHistory(state.history, project);

  if (history === state.history) {
    return state;
  }

  return {
    ...state,
    history,
    undoGroupStatus:
      state.undoGroupStatus === "started" ? "updating" : state.undoGroupStatus,
  };
}

export function undoProjectState(state: ProjectState): ProjectState {
  const history = undo(state.history);

  return endUndoGroup({
    ...state,
    history,
  });
}

export function redoProjectState(state: ProjectState): ProjectState {
  const history = redo(state.history);

  return endUndoGroup({
    ...state,
    history,
  });
}

export function acceptSavedSession(
  state: ProjectState,
  savedSession: ProjectSession,
): ProjectState {
  const { project, ...sessionData } = savedSession;

  return {
    session: sessionData,

    history: {
      ...state.history,
      present: project,
    },

    undoGroupStatus: "inactive",
  };
}

export function isProjectDirty(state: ProjectState): boolean {
  const savedProject = state.session.savedProject;
  const currentProject = state.history.present;

  if (savedProject === currentProject) {
    return false;
  }

  const normalizedProject: Project = {
    ...currentProject,

    metadata: {
      ...currentProject.metadata,
      updatedAt: savedProject.metadata.updatedAt,
    },
  };

  return hasProjectChanges(compareProjects(savedProject, normalizedProject));
}

export function beginUndoGroup(state: ProjectState): ProjectState {
  if (state.undoGroupStatus !== "inactive") {
    return state;
  }

  return {
    ...state,
    undoGroupStatus: "started",
  };
}

export function endUndoGroup(state: ProjectState): ProjectState {
  if (state.undoGroupStatus === "inactive") {
    return state;
  }

  return {
    ...state,
    undoGroupStatus: "inactive",
  };
}
