import { useEffect, useMemo, useState } from 'react';

const DEFAULT_ROWS_PER_PAGE = 25;

// Client-side pagination for EntityTable's opt-in `paginationConfig` prop.
// The list hooks (useTutors/useFamilies/useStudents/useReports/
// useVerificationQueue) already fetch and cache the full filtered array —
// this hook only decides which slice of that array is rendered, it doesn't
// change what's fetched. Keeping the "what's visible" decision here (rather
// than passing the full array straight into EntityTable) is also the seam a
// future ticket would use to swap in real windowing (react-window/
// react-virtual) if profiling ever shows it's necessary — the calling page
// wouldn't need to change either way.
export function useTablePagination(rows, initialRowsPerPage = DEFAULT_ROWS_PER_PAGE) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(initialRowsPerPage);

  // A new search/filter reshapes the row count — land back on page 0 so the
  // admin never lands on a now out-of-range or empty page.
  useEffect(() => {
    setPage(0);
  }, [rows.length]);

  const pageRows = useMemo(
    () => rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [rows, page, rowsPerPage],
  );

  const paginationConfig = useMemo(
    () => ({
      page,
      rowsPerPage,
      total: rows.length,
      onPageChange: setPage,
      onRowsPerPageChange: (nextRowsPerPage) => {
        setRowsPerPage(nextRowsPerPage);
        setPage(0);
      },
    }),
    [page, rowsPerPage, rows.length],
  );

  return { pageRows, paginationConfig };
}
