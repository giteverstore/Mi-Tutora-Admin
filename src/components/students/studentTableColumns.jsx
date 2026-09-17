import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import StatusChip from '../management/StatusChip';
import EntityLink from '../entity/EntityLink';
import { REQUEST_STATUS_KEY, REQUEST_STATUS_LABEL } from '../families/familyStatusMaps';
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

export const studentTableColumns = [
  {
    id: 'platformUserId',
    label: 'Student ID',
    minWidth: 110,
    render: (row) => (
      <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
        {row.platformUserId}
      </Typography>
    ),
  },
  {
    id: 'name',
    label: 'Student Name',
    minWidth: 170,
    render: (row) => (
      <Box>
        <Typography variant="body2" fontWeight={600}>
          {row.name || '—'}
        </Typography>
        {row.classLevel && (
          <Typography variant="caption" color="text.secondary">
            {row.classLevel}
          </Typography>
        )}
      </Box>
    ),
  },
  {
    id: 'parentName',
    label: 'Parent',
    minWidth: 160,
    render: (row) =>
      row.parentId ? (
        <EntityLink entity="family" id={row.parentId} label={row.parentName || 'View Family'} />
      ) : (
        <Typography variant="body2" color="text.secondary">—</Typography>
      ),
  },
  {
    id: 'classLevel',
    label: 'Class',
    minWidth: 90,
    hideBelow: 'sm',
    render: (row) => <Typography variant="body2">{row.classLevel || '—'}</Typography>,
  },
  {
    id: 'board',
    label: 'Board',
    minWidth: 110,
    hideBelow: 'sm',
    render: (row) => <Typography variant="body2">{row.board || '—'}</Typography>,
  },
  {
    id: 'category',
    label: 'Category',
    minWidth: 120,
    hideBelow: 'md',
    render: (row) => <Typography variant="body2">{row.category}</Typography>,
  },
  {
    id: 'assignedTutorName',
    label: 'Assigned Tutor',
    minWidth: 150,
    hideBelow: 'md',
    render: (row) =>
      row.assignedTutorId ? (
        <EntityLink entity="tutor" id={row.assignedTutorId} label={row.assignedTutorName || 'View Tutor'} />
      ) : (
        <Typography variant="body2" color="text.secondary">Not assigned</Typography>
      ),
  },
  {
    id: 'activeTuitionRequest',
    label: 'Active Tuition Request',
    minWidth: 150,
    hideBelow: 'lg',
    render: (row) =>
      row.activeTuitionRequest ? (
        <StatusChip
          status={REQUEST_STATUS_KEY[row.activeTuitionRequest.status] ?? 'pending'}
          label={REQUEST_STATUS_LABEL[row.activeTuitionRequest.status] ?? row.activeTuitionRequest.status}
        />
      ) : (
        <Typography variant="body2" color="text.secondary">None</Typography>
      ),
  },
  {
    id: 'accountStatus',
    label: 'Status',
    minWidth: 100,
    render: (row) => <StatusChip status={row.accountStatus} />,
  },
  {
    id: 'joinedDate',
    label: 'Joined',
    minWidth: 110,
    hideBelow: 'lg',
    render: (row) => (
      <Typography variant="body2">
        {row.joinedDate ? dayjs(row.joinedDate).format('MMM D, YYYY') : '—'}
      </Typography>
    ),
  },
];
