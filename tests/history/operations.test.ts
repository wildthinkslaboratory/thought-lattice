import { describe, it, expect } from "vitest";

import {
  createHistory,
  pushHistory,
  replacePresent,
  canUndo,
  canRedo,
  undo,
  redo,
} from "../../src/history/operations";

describe("history operations", () => {
  it("creates an empty history", () => {
    const history = createHistory(0);

    expect(history.past).toEqual([]);
    expect(history.present).toBe(0);
    expect(history.future).toEqual([]);

    expect(canUndo(history)).toBe(false);
    expect(canRedo(history)).toBe(false);
  });

  it("records a new state", () => {
    let history = createHistory(0);

    history = pushHistory(history, 1);
    history = pushHistory(history, 2);

    expect(history.past).toEqual([0, 1]);
    expect(history.present).toBe(2);
    expect(history.future).toEqual([]);
  });

  it("undoes a change", () => {
    let history = createHistory(0);

    history = pushHistory(history, 1);
    history = pushHistory(history, 2);

    history = undo(history);

    expect(history.past).toEqual([0]);
    expect(history.present).toBe(1);
    expect(history.future).toEqual([2]);
  });

  it("redoes a change", () => {
    let history = createHistory(0);

    history = pushHistory(history, 1);
    history = pushHistory(history, 2);

    history = undo(history);
    history = redo(history);

    expect(history.past).toEqual([0, 1]);
    expect(history.present).toBe(2);
    expect(history.future).toEqual([]);
  });

  it("supports multiple undo and redo operations", () => {
    let history = createHistory(0);

    history = pushHistory(history, 1);
    history = pushHistory(history, 2);
    history = pushHistory(history, 3);

    history = undo(history);
    history = undo(history);

    expect(history.present).toBe(1);
    expect(history.future).toEqual([2, 3]);

    history = redo(history);
    history = redo(history);

    expect(history.present).toBe(3);
    expect(history.future).toEqual([]);
  });

  it("discards redo history after a new edit", () => {
    let history = createHistory(0);

    history = pushHistory(history, 1);
    history = pushHistory(history, 2);

    history = undo(history);
    history = pushHistory(history, 10);

    expect(history.past).toEqual([0, 1]);
    expect(history.present).toBe(10);
    expect(history.future).toEqual([]);

    expect(canRedo(history)).toBe(false);
  });

  it("does nothing when undo is unavailable", () => {
    const history = createHistory(0);

    expect(undo(history)).toBe(history);
  });

  it("does nothing when redo is unavailable", () => {
    const history = createHistory(0);

    expect(redo(history)).toBe(history);
  });

  it("does not record an identical state", () => {
    const state = { value: 0 };
    const history = createHistory(state);

    expect(pushHistory(history, state)).toBe(history);
  });

  it("limits the size of the history", () => {
    let history = createHistory(0);

    history = pushHistory(history, 1, 3);
    history = pushHistory(history, 2, 3);
    history = pushHistory(history, 3, 3);
    history = pushHistory(history, 4, 3);

    expect(history.past).toEqual([1, 2, 3]);
    expect(history.present).toBe(4);
  });

  it("rejects an invalid history limit", () => {
    const history = createHistory(0);

    expect(() => pushHistory(history, 1, 0)).toThrow();
  });

  it("groups multiple updates into one operation", () => {
    let history = createHistory(0);

    history = pushHistory(history, 1);

    history = replacePresent(history, 2);
    history = replacePresent(history, 3);
    history = replacePresent(history, 4);

    expect(history.past).toEqual([0]);
    expect(history.present).toBe(4);

    history = undo(history);

    expect(history.present).toBe(0);

    history = redo(history);

    expect(history.present).toBe(4);
  });

  it("preserves previous history objects", () => {
    const original = createHistory(0);

    const modified = pushHistory(original, 1);

    expect(original.present).toBe(0);
    expect(original.past).toEqual([]);

    expect(modified.present).toBe(1);
    expect(modified.past).toEqual([0]);
  });
});
