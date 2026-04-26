export interface PaginationInput {
  page?: number;
  limit?: number;
  defaultLimit?: number;
  maxLimit?: number;
}

export interface PaginationResult {
  page: number;
  limit: number;
  skip: number;
}

export const parsePagination = ({
  page = 1,
  limit,
  defaultLimit = 50,
  maxLimit = 100
}: PaginationInput): PaginationResult => {
  const safePage = Number.isInteger(page) && page > 0 ? page : 1;

  const normalizedLimit = Number.isInteger(limit) ? Number(limit) : defaultLimit;
  const boundedLimit = Math.min(Math.max(normalizedLimit, 1), maxLimit);

  return {
    page: safePage,
    limit: boundedLimit,
    skip: (safePage - 1) * boundedLimit
  };
};
