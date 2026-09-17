import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import StatusChip from '../management/StatusChip';
import { SEVERITY_STYLES } from '../../services/auditService';
import dayjs from '../../utils/dayjs';

export const auditTableColumns = [
  {
    id: 'timestamp',
    label: 'Timestamp',
    minWidth: 150,
    render: (row) => (
      <Typography variant="body2">
        {row.timestamp ? dayjs(row.timestamp).format('MMM D, YYYY h:mm A') : '—'}
      </Typography>
    ),
  },
  {
    id: 'actionLabel',
    label: 'Action',
    minWidth: 200,
    render: (row) => (
      <Typography variant="body2" fontWeight={600}>
        {row.actionLabel}
      </Typography>
    ),
  },
  {
    id: 'entity',
    label: 'Entity',
    minWidth: 180,
    hideBelow: 'sm',
    render: (row) => (
      <Box>
        <Typography variant="body2">{row.entityTypeLabel}</Typography>
        {row.entityName && (
          <Typography variant="caption" color="text.secondary" noWrap>
            {row.entityName}
          </Typography>
        )}
      </Box>
    ),
  },
  {
    id: 'adminEmail',
    label: 'Admin',
    minWidth: 180,
    hideBelow: 'md',
    render: (row) => (
      <Typography variant="body2" color="text.secondary">
        {row.adminEmail || '—'}
      </Typography>
    ),
  },
  {
    id: 'message',
    label: 'Description',
    minWidth: 240,
    hideBelow: 'lg',
    render: (row) => (
      <Typography variant="body2" color="text.secondary" noWrap>
        {row.message || '—'}
      </Typography>
    ),
  },
  {
    id: 'severity',
    label: 'Severity',
    minWidth: 100,
    render: (row) => <StatusChip status={row.severity} overrides={SEVERITY_STYLES} />,
  },
];
