import type { NodeId } from "./Node";

export interface ProjectChanges {
  readonly addedNodes: readonly NodeId[];
  readonly modifiedNodes: readonly NodeId[];
  readonly removedNodes: readonly NodeId[];

  readonly graphChanged: boolean;
  readonly layoutChanged: boolean;
  readonly metadataChanged: boolean;
  readonly graphViewSettingsChanged: boolean;
  readonly tagsChanged: boolean;
}
