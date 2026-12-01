interface Shortcut {
  key: string;
  mod?: boolean;
  shift?: boolean;
  alt?: boolean;
}

export const shortcuts = {
  newProject: { key: "n", mod: true, alt: true },
  openProject: { key: "o", mod: true, alt: true },
  saveProject: { key: "s", mod: true },
  undo: { key: "z", mod: true },
  redo: { key: "z", mod: true, shift: true },
  newNode: { key: "a", mod: true, alt: true },
  deleteSelection: { key: "Delete" },
  clearSelection: { key: "Escape" },
} satisfies Record<string, Shortcut>;

const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

export function matchesShortcut(
  event: KeyboardEvent,
  shortcut: Shortcut,
): boolean {
  const keyMatches =
    shortcut.alt && /^[a-z]$/i.test(shortcut.key)
      ? event.code === `Key${shortcut.key.toUpperCase()}`
      : event.key.toLowerCase() === shortcut.key.toLowerCase();

  return (
    keyMatches &&
    event.metaKey === (isMac && !!shortcut.mod) &&
    event.ctrlKey === (!isMac && !!shortcut.mod) &&
    event.shiftKey === !!shortcut.shift &&
    event.altKey === !!shortcut.alt
  );
}

export function shortcutLabel(shortcut: Shortcut): string {
  const parts: string[] = [];

  if (isMac) {
    if (shortcut.shift) parts.push("⇧");
    if (shortcut.alt) parts.push("⌥");
    if (shortcut.mod) parts.push("⌘");
  } else {
    if (shortcut.mod) parts.push("Ctrl");
    if (shortcut.alt) parts.push("Alt");
    if (shortcut.shift) parts.push("Shift");
  }

  const key = shortcut.key === "Escape" ? "Esc" : shortcut.key.toUpperCase();

  parts.push(
    shortcut.key.length === 1
      ? key
      : shortcut.key === "Escape"
        ? "Esc"
        : shortcut.key,
  );

  return parts.join(isMac ? "" : "+");
}
