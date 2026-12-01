import { useEffect } from "react";

import { shortcuts, matchesShortcut } from "../commands/shortcuts";

interface KeyboardShortcutOptions {
  isBusy: boolean;
  hasProject: boolean;
  isDirty: boolean;
  hasSelection: boolean;
  canUndo: boolean;
  canRedo: boolean;
  disabled?: boolean;

  onNewProject: () => void;
  onOpenProject: () => void;
  onSaveProject: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onCreateNode: () => void;
  onDeleteSelection: () => void;
  onClearSelection: () => void;
}

export function useKeyboardShortcuts(options: KeyboardShortcutOptions): void {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (options.disabled || event.defaultPrevented || event.isComposing) {
        return;
      }

      if (event.defaultPrevented || event.isComposing) {
        return;
      }

      const target = event.target;

      const isEditing =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest("input, textarea, .cm-editor") !== null);

      function execute(action: () => void, enabled: boolean = true): void {
        event.preventDefault();

        if (enabled && !options.isBusy && !event.repeat) {
          action();
        }
      }

      // File operations work even while editing text.

      if (matchesShortcut(event, shortcuts.newProject)) {
        execute(options.onNewProject);
        return;
      }

      if (matchesShortcut(event, shortcuts.openProject)) {
        execute(options.onOpenProject);
        return;
      }

      if (matchesShortcut(event, shortcuts.saveProject)) {
        execute(options.onSaveProject, options.hasProject && options.isDirty);
        return;
      }

      // Leave text-editing commands to the editor.

      if (isEditing) {
        return;
      }

      if (matchesShortcut(event, shortcuts.undo)) {
        execute(options.onUndo, options.canUndo);
      } else if (matchesShortcut(event, shortcuts.redo)) {
        execute(options.onRedo, options.canRedo);
      } else if (matchesShortcut(event, shortcuts.newNode)) {
        execute(options.onCreateNode, options.hasProject);
      } else if (
        matchesShortcut(event, shortcuts.deleteSelection) ||
        matchesShortcut(event, { key: "Backspace" })
      ) {
        execute(options.onDeleteSelection, options.hasSelection);
      } else if (matchesShortcut(event, shortcuts.clearSelection)) {
        execute(options.onClearSelection, options.hasSelection);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [options]);
}
