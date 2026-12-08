export interface PaginationOptions {
  page: number;
  pageSize: number;
}

export interface PaginationResult {
  skip: number;
  limit: number;
  page: number;
  pageSize: number;
}

export function parsePagination(
  pageValue: string | number | undefined,
  pageSizeValue: string | number | undefined,
  maxPageSize = 100,
): PaginationResult {
  const page = Math.max(1, Number.parseInt(String(pageValue ?? "1"), 10) || 1);
  const requestedSize = Number.parseInt(String(pageSizeValue ?? "20"), 10) || 20;
  const pageSize = Math.min(Math.max(1, requestedSize), maxPageSize);
  return {
    skip: (page - 1) * pageSize,
    limit: pageSize,
    page,
    pageSize,
  };
}
