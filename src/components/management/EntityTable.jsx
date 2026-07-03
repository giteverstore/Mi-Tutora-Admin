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
import LoadingSkeleton from './LoadingSkeleton';
import EmptyState from './EmptyState';

const ROWS_PER_PAGE_OPTIONS = [10, 25, 50];

function getResponsiveDisplay(hideBelow) {
  if (!hideBelow) return undefined;
  return { xs: 'none', [hideBelow]: 'table-cell' };
}

/**
 * EntityTable — reusable data table with opt-in enhancements.
 *
 * Core props (same as before, fully backwards-compatible):
 *   columns, rows, getRowId, loading, onRowClick, renderRowActions, emptyState
 *
 * Opt-in pagination (pass paginationConfig to enable):
 *   paginationConfig: { page, rowsPerPage, total, onPageChange, onRowsPerPageChange }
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
  // Pagination
  paginationConfig,
  // Sorting
  sortConfig,
  onSortChange,
  // Bulk selection
  selectedIds,
  onSelectionChange,
}) {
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
        <Table sx={{ minWidth: 720 }}>
          <TableHead>
            <TableRow>
              {hasSelection && (
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={handleSelectAll}
                    size="small"
                  />
                </TableCell>
              )}
              {columns.map((column) => (
                <TableCell
                  key={column.id}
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
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Actions
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => {
              const id = getRowId(row);
              const isSelected = hasSelection && (selectedIds ?? []).includes(id);
              return (
                <TableRow
                  key={id}
                  hover
                  selected={isSelected}
                  onClick={() => onRowClick?.(row)}
                  sx={{ cursor: onRowClick ? 'pointer' : 'default' }}
                >
                  {hasSelection && (
                    <TableCell padding="checkbox" onClick={(e) => { e.stopPropagation(); handleSelectRow(row); }}>
                      <Checkbox checked={isSelected} size="small" />
                    </TableCell>
                  )}
                  {columns.map((column) => (
                    <TableCell
                      key={column.id}
                      align={column.align ?? 'left'}
                      sx={{ display: getResponsiveDisplay(column.hideBelow) }}
                    >
                      {column.render ? column.render(row) : row[column.id]}
                    </TableCell>
                  ))}
                  {renderRowActions && (
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      {renderRowActions(row)}
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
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

export default EntityTable;
