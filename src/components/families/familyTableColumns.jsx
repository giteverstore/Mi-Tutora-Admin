import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import StatusChip from '../management/StatusChip';
import dayjs from '../../utils/dayjs';

export function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export const familyTableColumns = [
  {
    id: 'platformUserId',
    label: 'Parent ID',
    minWidth: 110,
    render: (row) => (
      <Typography variant="body2" fontWeight={600} sx={{ fontFamily: 'monospace' }}>
        {row.platformUserId}
      </Typography>
    ),
  },
  {
    id: 'name',
    label: 'Parent Name',
    minWidth: 170,
    render: (row) => (
      <Box>
        <Typography variant="body2" fontWeight={600}>
          {row.name || '—'}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {row.city || '—'}
        </Typography>
      </Box>
    ),
  },
  {
    id: 'phone',
    label: 'Phone',
    minWidth: 130,
    hideBelow: 'md',
    render: (row) => (
      <Typography variant="body2">{row.phone || '—'}</Typography>
    ),
  },
  {
    id: 'email',
    label: 'Email',
    minWidth: 180,
    hideBelow: 'lg',
    render: (row) => (
      <Typography variant="body2" noWrap>{row.email || '—'}</Typography>
    ),
  },
  {
    id: 'studentCount',
    label: 'Students',
    minWidth: 90,
    hideBelow: 'sm',
    render: (row) => (
      <Typography variant="body2">{row.studentCount}</Typography>
    ),
  },
  {
    id: 'activeRequestCount',
    label: 'Active Requests',
    minWidth: 130,
    hideBelow: 'md',
    render: (row) => (
      <Typography variant="body2">{row.activeRequestCount}</Typography>
    ),
  },
  {
    id: 'reportCount',
    label: 'Reports',
    minWidth: 90,
    hideBelow: 'lg',
    render: (row) => (
      <Typography variant="body2" color={row.reportCount > 0 ? 'error.main' : 'text.primary'}>
        {row.reportCount}
      </Typography>
    ),
  },
  {
    id: 'accountStatus',
    label: 'Status',
    minWidth: 110,
    render: (row) => <StatusChip status={row.accountStatus} />,
  },
  {
    id: 'joinedDate',
    label: 'Joined',
    minWidth: 120,
    hideBelow: 'lg',
    render: (row) => (
      <Typography variant="body2">
        {row.joinedDate ? dayjs(row.joinedDate).format('MMM D, YYYY') : '—'}
      </Typography>
    ),
  },
];
