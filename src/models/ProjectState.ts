import type { Project } from "./Project";
import type { ProjectSession } from "./ProjectSession";
import type { History } from "./History";

export type UndoGroupStatus = "inactive" | "started" | "updating";

export interface ProjectState {
  readonly session: Omit<ProjectSession, "project">;
  readonly history: History<Project>;
  undoGroupStatus: UndoGroupStatus;
}
