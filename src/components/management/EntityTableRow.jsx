import { memo } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Checkbox from '@mui/material/Checkbox';
import { getResponsiveDisplay } from './tableUtils';

/**
 * A single EntityTable row, split out and memoized so a re-render of the
 * table (e.g. the parent page re-rendering for unrelated state, like a
 * dialog opening) only re-renders rows whose own props actually changed —
 * not every row currently on screen.
 *
 * This split is also the seam a future ticket would use to swap in a
 * virtualized row renderer (react-window/react-virtual) if profiling ever
 * shows a real production dataset needs it — only what mounts this
 * component would change, not the row itself.
 */
function EntityTableRow({ row, columns, isSelected, hasSelection, onRowClick, onSelectRow, renderRowActions }) {
  return (
    <TableRow
      hover
      selected={isSelected}
      onClick={() => onRowClick?.(row)}
      sx={{ cursor: onRowClick ? 'pointer' : 'default' }}
    >
      {hasSelection && (
        <TableCell padding="checkbox" onClick={(e) => { e.stopPropagation(); onSelectRow(row); }}>
          <Checkbox checked={isSelected} size="small" inputProps={{ 'aria-label': 'Select row' }} />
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
}

export default memo(EntityTableRow);
