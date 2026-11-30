import type { FileChange } from "../models/FileSnapshot";

export class ProjectConflictError extends Error {
  readonly changes: readonly FileChange[];

  constructor(changes: readonly FileChange[]) {
    const details = changes
      .map(({ path, type }) => `${type}: ${path}`)
      .join("\n");

    super(
      "Project files have changed outside Thought Lattice.\n" +
        "Saving has been blocked to protect your data.\n\n" +
        details,
    );

    this.name = "ProjectConflictError";
    this.changes = changes;
  }
}
