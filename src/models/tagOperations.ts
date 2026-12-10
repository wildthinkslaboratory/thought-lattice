import type { Tag, TagId } from "./Tag";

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

export function isValidTagList(data: unknown): data is Tag[] {
  if (!Array.isArray(data)) {
    return false;
  }

  const ids = new Set<string>();
  const names = new Set<string>();

  for (const tag of data) {
    if (typeof tag !== "object" || tag === null || Array.isArray(tag)) {
      return false;
    }

    if (typeof tag.id !== "string" || tag.id.trim() === "") {
      return false;
    }

    if (typeof tag.name !== "string" || tag.name.trim() === "") {
      return false;
    }

    if (
      tag.color !== null &&
      (typeof tag.color !== "string" || !/^#[0-9a-fA-F]{6}$/.test(tag.color))
    ) {
      return false;
    }

    const normalizedName = tag.name.trim().toLowerCase();

    if (ids.has(tag.id) || names.has(normalizedName)) {
      return false;
    }

    ids.add(tag.id);
    names.add(normalizedName);
  }

  return true;
}

export function areTagListsEqual(a: Tag[], b: Tag[]): boolean {
  return (
    a.length === b.length &&
    a.every((tag, index) => {
      const other = b[index];

      return (
        tag.id === other.id &&
        tag.name === other.name &&
        tag.color === other.color
      );
    })
  );
}
