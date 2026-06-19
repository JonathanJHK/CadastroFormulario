// pagination.interface.ts
export interface iPaginationMeta {
  total: number;
  page: number;
  limit: number;
}

export interface iPaginatedResponse<T> extends iPaginationMeta {
  data: T[];
}
