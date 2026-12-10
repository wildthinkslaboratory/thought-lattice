import type { Graph } from "./Graph";
import type { NodeId } from "./Node";
import type { Position } from "./Position";
import type { Tag } from "./Tag";
import type { GraphViewSettings } from "./GraphViewSettings";

export type ProjectId = string;

export interface ProjectMetadata {
  readonly id: ProjectId;
  readonly name: string;
  readonly description: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface Project {
  readonly metadata: ProjectMetadata;
  readonly graph: Graph;
  readonly positions: ReadonlyMap<NodeId, Position>;
  readonly graphViewSettings: GraphViewSettings;
  readonly tags: Tag[];
}
