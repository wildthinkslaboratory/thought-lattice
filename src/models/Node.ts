import type { TagId } from "./Tag";

export type NodeId = string;

export interface Node {
  readonly id: NodeId;
  readonly title: string;
  readonly summary: string;
  readonly content: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly archived: boolean;
  readonly tagId: TagId | null;
}
