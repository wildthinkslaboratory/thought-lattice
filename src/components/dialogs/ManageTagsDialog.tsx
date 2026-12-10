import { useState } from "react";

import type { Tag, TagId } from "../../models/Tag";

import {
  createTag,
  addTag,
  updateTag,
  removeTag,
  type TagChanges,
} from "../../models/tagOperations";

import { isValidTagList } from "../../models/tagOperations";

import styles from "./ManageTagsDialog.module.css";

interface ManageTagsDialogProps {
  tags: Tag[];
  onApply: (tags: Tag[]) => void;
  onCancel: () => void;
}

export default function ManageTagsDialog({
  tags,
  onApply,
  onCancel,
}: ManageTagsDialogProps) {
  // Local draft state. The project is not modified
  // until the user applies the changes.
  const [draftTags, setDraftTags] = useState<Tag[]>(tags);

  // Validation
  const isValid = isValidTagList(draftTags);

  function hasDuplicateName(tag: Tag): boolean {
    const name = tag.name.trim().toLowerCase();

    return draftTags.some(
      (other) =>
        other.id !== tag.id && other.name.trim().toLowerCase() === name,
    );
  }

  // Tag operations
  function handleAddTag() {
    const tag = createTag("", null);

    setDraftTags((previous) => addTag(previous, tag));
  }

  function handleUpdateTag(tagId: TagId, changes: TagChanges) {
    setDraftTags((previous) => updateTag(previous, tagId, changes));
  }

  function handleRemoveTag(tagId: TagId) {
    setDraftTags((previous) => removeTag(previous, tagId));
  }

  // Dialog operations
  function handleApply() {
    if (!isValid) {
      return;
    }

    onApply(
      draftTags.map((tag) => ({
        ...tag,
        name: tag.name.trim(),
      })),
    );
  }

  return (
    <div className={styles.overlay}>
      <section
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="manage-tags-title"
      >
        <div className={styles.header}>
          <h2 id="manage-tags-title">Manage Tags</h2>
        </div>

        <div className={styles.content}>
          <div className={styles.description}>
            Define the tags and colors available in this project.
          </div>

          <div className={styles.tagList}>
            {draftTags.length > 0 && (
              <div className={styles.columnHeaders}>
                <span>Color</span>
                <span>Name</span>
                <span />
              </div>
            )}

            {draftTags.map((tag) => {
              const invalidName =
                tag.name.trim() === "" || hasDuplicateName(tag);

              return (
                <div key={tag.id} className={styles.tagRow}>
                  <div className={styles.colorControls}>
                    <input
                      type="color"
                      className={styles.colorPicker}
                      value={tag.color ?? "#ffffff"}
                      disabled={tag.color === null}
                      aria-label={`Color for ${tag.name || "new tag"}`}
                      onChange={(event) =>
                        handleUpdateTag(tag.id, {
                          color: event.target.value,
                        })
                      }
                    />

                    <label
                      className={styles.noColor}
                      title="Use default node color"
                    >
                      <input
                        type="checkbox"
                        checked={tag.color === null}
                        onChange={(event) =>
                          handleUpdateTag(tag.id, {
                            color: event.target.checked ? null : "#7099c7",
                          })
                        }
                      />
                      Default
                    </label>
                  </div>

                  <input
                    type="text"
                    className={`${styles.nameInput} ${
                      invalidName ? styles.invalid : ""
                    }`}
                    value={tag.name}
                    placeholder="Tag name"
                    aria-label="Tag name"
                    aria-invalid={invalidName}
                    onChange={(event) =>
                      handleUpdateTag(tag.id, {
                        name: event.target.value,
                      })
                    }
                  />

                  <button
                    type="button"
                    className={styles.removeButton}
                    title="Delete tag"
                    aria-label={`Delete ${tag.name || "new tag"}`}
                    onClick={() => handleRemoveTag(tag.id)}
                  >
                    ×
                  </button>
                </div>
              );
            })}

            {draftTags.length === 0 && (
              <div className={styles.empty}>No tags have been defined.</div>
            )}
          </div>

          <button
            type="button"
            className={styles.addButton}
            onClick={handleAddTag}
          >
            + Add Tag
          </button>

          {!isValid && (
            <div className={styles.validationMessage} role="alert">
              Tags must have nonempty, unique names and valid colors.
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            type="button"
            className={styles.applyButton}
            disabled={!isValid}
            onClick={handleApply}
          >
            Apply
          </button>
        </div>
      </section>
    </div>
  );
}
