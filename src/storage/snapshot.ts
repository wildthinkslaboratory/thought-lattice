import type { FileSnapshot, FileChange } from "../models/FileSnapshot";

export function compareSnapshots(
  previous: FileSnapshot,
  current: FileSnapshot,
): FileChange[] {
  const changes: FileChange[] = [];

  for (const [path, oldFingerprint] of previous) {
    const newFingerprint = current.get(path);

    if (!newFingerprint) {
      changes.push({
        path,
        type: "removed",
      });

      continue;
    }

    if (
      oldFingerprint.size !== newFingerprint.size ||
      oldFingerprint.hash !== newFingerprint.hash
    ) {
      changes.push({
        path,
        type: "modified",
      });
    }
  }

  for (const path of current.keys()) {
    if (!previous.has(path)) {
      changes.push({
        path,
        type: "added",
      });
    }
  }

  return changes;
}
