import type { Tag, TagId } from "../models/Tag";

export function createTag(name: string, color: string | null = null): Tag {
  return {
    id: crypto.randomUUID(),
    name,
    color,
  };
}

export function addTag(tags: Tag[], tag: Tag): Tag[] {
  return [...tags, tag];
}

export type TagChanges = Partial<Pick<Tag, "name" | "color">>;

export function updateTag(
  tags: Tag[],
  tagId: TagId,
  changes: TagChanges,
): Tag[] {
  return tags.map((tag) => (tag.id === tagId ? { ...tag, ...changes } : tag));
}

export function removeTag(tags: Tag[], tagId: TagId): Tag[] {
  return tags.filter((tag) => tag.id !== tagId);
}
