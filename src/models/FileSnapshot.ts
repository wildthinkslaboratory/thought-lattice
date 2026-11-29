export interface FileFingerprint {
  readonly size: number;
  readonly hash: string;
}

export type FileSnapshot = ReadonlyMap<string, FileFingerprint>;

export type FileChangeType = "added" | "removed" | "modified";

export interface FileChange {
  readonly path: string;
  readonly type: FileChangeType;
}
