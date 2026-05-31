export interface AgGridFilter {
  filterType: 'text' | 'number' | 'date';
  type: string;
  filter?: string | number;
  filterTo?: number;
}

export interface AgGridSort {
  colId: string;
  sort: 'asc' | 'desc';
}

export interface AgGridRequest {
  startRow: number;
  endRow: number;
  filterModel: Record<string, AgGridFilter>;
  sortModel: AgGridSort[];
}

export interface AgGridResponse<T> {
  rowData: T[];
  rowCount: number;
}