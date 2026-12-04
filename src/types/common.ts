export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface IdEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}
