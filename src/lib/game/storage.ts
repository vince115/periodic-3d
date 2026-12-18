import {
  DEFAULT_RANGE,
  parseRange,
  RANGE_STORAGE_KEY,
  serializeRange,
  type GameRange,
} from "./range";

/** The range of the last round, kept in this browser only. Storage can be blocked (private windows): then nothing is kept. */
export function loadRange(): GameRange {
  try {
    return parseRange(localStorage.getItem(RANGE_STORAGE_KEY)) ?? DEFAULT_RANGE;
  } catch {
    return DEFAULT_RANGE;
  }
}

export function saveRange(range: GameRange): void {
  try {
    localStorage.setItem(RANGE_STORAGE_KEY, serializeRange(range));
  } catch {
    // Not remembering the range is acceptable.
  }
}
