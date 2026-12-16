export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: Pagination;
}
