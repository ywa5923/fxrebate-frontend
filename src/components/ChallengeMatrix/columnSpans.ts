import type { ColumnHeader, RowHeader, StaticMatrixCell } from "./types";

interface IndexedCell {
  cell: StaticMatrixCell;
  rowIndex: number;
  columnIndex: number;
}

export interface ColumnGroup {
  columns: ColumnHeader[];
  entries: IndexedCell[];
}

export function indexCells(matrix: StaticMatrixCell[][]) {
  const rows = new Map<string, Map<string, IndexedCell>>();
  matrix.forEach((row, rowIndex) => {
    row.forEach((cell, columnIndex) => {
      const byColumn = rows.get(cell.row_slug) ?? new Map<string, IndexedCell>();
      byColumn.set(cell.col_slug, { cell, rowIndex, columnIndex });
      rows.set(cell.row_slug, byColumn);
    });
  });
  return rows;
}

export function getColumnGroups(
  row: RowHeader, columns: ColumnHeader[], byColumn?: Map<string, IndexedCell>,
): ColumnGroup[] {
  const groups: ColumnGroup[] = [];
  for (let index = 0; index < columns.length; index++) {
    const end = row.colspan_end;
    if (index === row.colspan_start && end != null && Number.isInteger(end) && end > index) {
      const covered = columns.slice(index, end + 1);
      const entries = covered.map(column => byColumn?.get(column.slug));
      if (entries.every((entry): entry is IndexedCell => entry !== undefined)) {
        groups.push({ columns: covered, entries });
        index += covered.length - 1;
        continue;
      }
    }
    const column = columns[index];
    const entry = byColumn?.get(column.slug);
    groups.push({ columns: [column], entries: entry ? [entry] : [] });
  }
  return groups;
}

export function updateGroup(
  matrix: StaticMatrixCell[][], entries: IndexedCell[],
  update: (cell: StaticMatrixCell) => StaticMatrixCell,
): StaticMatrixCell[][] {
  const next = [...matrix];
  for (const { rowIndex, columnIndex } of entries) {
    if (next[rowIndex] === matrix[rowIndex]) next[rowIndex] = [...matrix[rowIndex]];
    next[rowIndex][columnIndex] = update(next[rowIndex][columnIndex]);
  }
  return next;
}
