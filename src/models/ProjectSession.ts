import type { Project } from "./Project";
import type { FileSnapshot } from "./FileSnapshot";

export interface ProjectSession {
  readonly project: Project;
  readonly savedProject: Project;
  readonly directory: FileSystemDirectoryHandle;
  readonly snapshot: FileSnapshot;
}
