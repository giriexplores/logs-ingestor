interface PaginationControlsProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (nextPage: number) => void;
  onLimitChange: (nextLimit: number) => void;
}

const PaginationControls = ({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  onLimitChange
}: PaginationControlsProps): JSX.Element => {
  return (
    <div className="pagination-row">
      <div className="pagination-actions">
        <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </button>

        <span>
          Page {page} of {totalPages}
        </span>

        <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          Next
        </button>
      </div>

      <div className="limit-selector">
        <label>
          Rows per page
          <select value={limit} onChange={(event) => onLimitChange(Number(event.target.value))}>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </label>
        <span>Total: {total}</span>
      </div>
    </div>
  );
};

export default PaginationControls;
