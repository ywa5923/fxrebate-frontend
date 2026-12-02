export interface ColumnHeader {
  slug: string;
  name: string;
  order: number;
  description: string | null;
}

export interface RowHeader {
  slug: string;
  name: string;
  order: number;
  is_percentage: boolean;
  description: string | null;
  broker_can_see: boolean;
  colspan_start: number | null;
  colspan_end: number | null;
}

export interface MatrixHeaders {
  columnHeaders: ColumnHeader[];
  rowHeaders: RowHeader[];
}

// Cell shape returned by the challenges API (plain text values, row_slug/col_slug, db id)
export interface StaticMatrixCell {
  id?: number | null;
  previous_value?: string | null;
  previous_public_value?: string | null;
  value: string | null;
  public_value?: string | null;
  is_updated_entry?: boolean | number;
  row_slug: string;
  col_slug: string;
  zone_id?: number | null;
  row_id?: number | null;
  column_id?: number | null;
  created_at?: string | null;
  updated_at?: string | null;
  type?: string;
  placeholder?: string | null;
  has_copied_public_value?: boolean | null;
}

export interface StaticMatrixData {
  [rowIndex: number]: StaticMatrixCell[];
}
