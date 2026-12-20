import { useSyncExternalStore } from "react";

// Viewport width -> number of poster columns. The grid reads this too, so the
// column count used for row filling always matches what is on screen.
const BREAKPOINTS = [
  [1536, 7],
  [1280, 6],
  [1024, 5],
  [768, 4],
  [480, 3],
];

const getColumns = () => {
  const width = window.innerWidth;
  for (const [min, cols] of BREAKPOINTS) if (width >= min) return cols;
  return 2;
};

const subscribe = (onChange) => {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
};

export function useGridColumns() {
  return useSyncExternalStore(subscribe, getColumns, () => 4);
}

/**
 * Trims a list to whole rows. With `hasMore` false (end of the results) the
 * tail is kept, since hiding real results would be worse than a short row.
 */
export function fillRows(items, columns, { hasMore = true, maxRows } = {}) {
  let rows = Math.floor(items.length / columns);
  if (maxRows) rows = Math.min(rows, maxRows);
  if (rows === 0 || (!hasMore && !maxRows)) return items;
  return items.slice(0, rows * columns);
}
