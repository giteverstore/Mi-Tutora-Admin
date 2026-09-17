import { memo } from 'react';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';
import TableSortLabel from '@mui/material/TableSortLabel';
import Checkbox from '@mui/material/Checkbox';
import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import LoadingSkeleton from './LoadingSkeleton';
import EmptyState from './EmptyState';
import EntityTableRow from './EntityTableRow';
import { getResponsiveDisplay } from './tableUtils';

const ROWS_PER_PAGE_OPTIONS = [10, 25, 50];

/**
 * EntityTable — reusable data table with opt-in enhancements.
 *
 * Core props (same as before, fully backwards-compatible):
 *   columns, rows, getRowId, loading, onRowClick, renderRowActions, emptyState
 *
 * Opt-in pagination (pass paginationConfig to enable):
 *   paginationConfig: { page, rowsPerPage, total, onPageChange, onRowsPerPageChange }
 *   `rows` is expected to already be the current page's slice (see
 *   useTablePagination) — this component only renders the `total` count in
 *   the pagination footer, it doesn't slice `rows` itself.
 *
 * Opt-in server-side sorting (columns need sortable:true, pass sortConfig to enable):
 *   sortConfig: { key, direction }
 *   onSortChange: (columnId) => void
 *
 * Opt-in bulk selection (pass onSelectionChange to enable):
 *   onSelectionChange: (selectedIds: string[]) => void
 *   selectedIds: string[]
 */
function EntityTable({
  columns,
  rows,
  getRowId = (row) => row.id,
  loading = false,
  onRowClick,
  renderRowActions,
  emptyState = {},
  ariaLabel = 'Data table',
  // Pagination
  paginationConfig,
  // Sorting
  sortConfig,
  onSortChange,
  // Bulk selection
  selectedIds,
  onSelectionChange,
}) {
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down('md'));

  const hasPagination = Boolean(paginationConfig);
  const hasSort = Boolean(sortConfig && onSortChange);
  const hasSelection = Boolean(onSelectionChange);

  const allSelected = hasSelection && rows.length > 0 && rows.every((r) => selectedIds?.includes(getRowId(r)));
  const someSelected = hasSelection && !allSelected && rows.some((r) => selectedIds?.includes(getRowId(r)));

  const handleSelectAll = () => {
    if (!onSelectionChange) return;
    if (allSelected) {
      onSelectionChange([]);
    } else {
      onSelectionChange(rows.map(getRowId));
    }
  };

  const handleSelectRow = (row) => {
    if (!onSelectionChange) return;
    const id = getRowId(row);
    const current = selectedIds ?? [];
    onSelectionChange(
      current.includes(id) ? current.filter((i) => i !== id) : [...current, id],
    );
  };

  if (loading) {
    return (
      <Paper elevation={0}>
        <LoadingSkeleton rows={6} columns={columns.length + (hasSelection ? 1 : 0)} />
      </Paper>
    );
  }

  if (rows.length === 0) {
    return (
      <Paper elevation={0}>
        <EmptyState {...emptyState} />
      </Paper>
    );
  }

  return (
    <Paper elevation={0} sx={{ overflow: 'hidden' }}>
      <TableContainer sx={{ overflowX: 'auto' }}>
        <Table sx={{ minWidth: 720 }} aria-label={ariaLabel} size={compact ? 'small' : 'medium'}>
          <TableHead>
            <TableRow>
              {hasSelection && (
                <TableCell padding="checkbox" component="th" scope="col">
                  <Checkbox
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={handleSelectAll}
                    size="small"
                    inputProps={{ 'aria-label': 'Select all rows' }}
                  />
                </TableCell>
              )}
              {columns.map((column) => (
                <TableCell
                  key={column.id}
                  component="th"
                  scope="col"
                  align={column.align ?? 'left'}
                  sortDirection={hasSort && sortConfig.key === column.id ? sortConfig.direction : false}
                  sx={{
                    minWidth: column.minWidth,
                    fontWeight: 700,
                    display: getResponsiveDisplay(column.hideBelow),
                  }}
                >
                  {hasSort && column.sortable ? (
                    <TableSortLabel
                      active={sortConfig.key === column.id}
                      direction={sortConfig.key === column.id ? sortConfig.direction : 'asc'}
                      onClick={() => onSortChange(column.id)}
                    >
                      {column.label}
                    </TableSortLabel>
                  ) : (
                    column.label
                  )}
                </TableCell>
              ))}
              {renderRowActions && (
                <TableCell component="th" scope="col" align="right" sx={{ fontWeight: 700 }}>
                  Actions
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <EntityTableRow
                key={getRowId(row)}
                row={row}
                columns={columns}
                isSelected={hasSelection && (selectedIds ?? []).includes(getRowId(row))}
                hasSelection={hasSelection}
                onRowClick={onRowClick}
                onSelectRow={handleSelectRow}
                renderRowActions={renderRowActions}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {hasPagination && (
        <Box sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
          <TablePagination
            component="div"
            count={paginationConfig.total}
            page={paginationConfig.page}
            rowsPerPage={paginationConfig.rowsPerPage}
            rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
            onPageChange={(_, newPage) => paginationConfig.onPageChange(newPage)}
            onRowsPerPageChange={(e) => paginationConfig.onRowsPerPageChange(parseInt(e.target.value, 10))}
          />
        </Box>
      )}
    </Paper>
  );
}

// Rendered on every list page (Tutors/Families/Students/Reports/
// Verification/Audit) — memoized so a sibling state change elsewhere on the
// page (drawer open/close, dialog state) doesn't force a full table
// re-render when this component's own props haven't changed.
export default memo(EntityTable);
