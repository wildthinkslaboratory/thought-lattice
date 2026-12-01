import type { History } from "../models/History";

const DEFAULT_HISTORY_LIMIT = 25;

export function createHistory<T>(initialState: T): History<T> {
  return {
    past: [],
    present: initialState,
    future: [],
  };
}

export function canUndo<T>(history: History<T>): boolean {
  return history.past.length > 0;
}

export function canRedo<T>(history: History<T>): boolean {
  return history.future.length > 0;
}

export function pushHistory<T>(
  history: History<T>,
  state: T,
  limit: number = DEFAULT_HISTORY_LIMIT,
): History<T> {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error("Invalid history limit");
  }

  if (Object.is(history.present, state)) {
    return history;
  }

  return {
    past: [...history.past, history.present].slice(-limit),
    present: state,
    future: [],
  };
}

export function undo<T>(history: History<T>): History<T> {
  if (!canUndo(history)) {
    return history;
  }

  return {
    past: history.past.slice(0, -1),
    present: history.past[history.past.length - 1],
    future: [history.present, ...history.future],
  };
}

export function redo<T>(history: History<T>): History<T> {
  if (!canRedo(history)) {
    return history;
  }

  return {
    past: [...history.past, history.present],
    present: history.future[0],
    future: history.future.slice(1),
  };
}

// this helps grouping a series of moves into a single move
// useful for edits that effect node position or text editing.
export function replacePresent<T>(history: History<T>, state: T): History<T> {
  if (Object.is(history.present, state)) {
    return history;
  }

  return {
    past: history.past,
    present: state,
    future: [],
  };
}
