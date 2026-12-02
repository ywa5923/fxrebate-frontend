import type {
  ColumnHeader,
  RowHeader,
  StaticMatrixCell,
} from "./types";

interface CreateEmptyMatrixParams {
  rowHeaders: RowHeader[];
  columnHeaders: ColumnHeader[];
  type: "challenge" | "placeholder";
  matrixPlaceholdersArray?: Record<string, string | null> | null;
}

/**
 * Builds an empty matrix structure (one cell per row/column combination) used
 * when the API returns no existing data. Placeholders are attached per cell,
 * except in "placeholder" mode where they don't apply.
 */
export function createEmptyMatrix({
  rowHeaders,
  columnHeaders,
  type,
  matrixPlaceholdersArray,
}: CreateEmptyMatrixParams): StaticMatrixCell[][] {
  return rowHeaders.map(row => columnHeaders.map(column => ({
    id: null,
    value: "",
    public_value: "",
    ...(type !== "placeholder" && {
      placeholder: matrixPlaceholdersArray?.[`${row.slug}-${column.slug}`] ?? null,
    }),
    row_slug: row.slug,
    col_slug: column.slug,
    type: "text",
  })));
}
