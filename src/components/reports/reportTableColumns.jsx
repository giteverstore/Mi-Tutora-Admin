import Typography from '@mui/material/Typography';
import StatusChip from '../management/StatusChip';
import PriorityChip from '../management/PriorityChip';
import { CASE_STATUS_KEY } from './reportStatusMap';
import dayjs from '../../utils/dayjs';

export const reportTableColumns = [
  {
    id: 'trackingId',
    label: 'Report ID',
    minWidth: 110,
    render: (row) => (
      <Typography variant="body2" fontWeight={600}>
        {row.trackingId}
      </Typography>
    ),
  },
  {
    id: 'tutorId',
    label: 'Reporter',
    minWidth: 150,
    render: (row) =>
      row.tutorName ? (
        <Typography variant="body2">{row.tutorName}</Typography>
      ) : (
        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
          {row.tutorId ? `${row.tutorId.slice(0, 12)}…` : '—'}
        </Typography>
      ),
  },
  {
    id: 'parentId',
    label: 'Reported Party',
    minWidth: 150,
    hideBelow: 'sm',
    render: (row) =>
      row.parentName ? (
        <Typography variant="body2">{row.parentName}</Typography>
      ) : (
        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
          {row.parentId ? `${row.parentId.slice(0, 12)}…` : '—'}
        </Typography>
      ),
  },
  {
    id: 'category',
    label: 'Report Type',
    minWidth: 190,
    hideBelow: 'md',
    render: (row) => (
      <Typography variant="body2" color="text.secondary">
        {row.category}
      </Typography>
    ),
  },
  {
    id: 'priority',
    label: 'Priority',
    minWidth: 110,
    render: (row) => <PriorityChip priority={row.priority} />,
  },
  {
    id: 'submittedDate',
    label: 'Submitted',
    minWidth: 130,
    hideBelow: 'lg',
    render: (row) => <Typography variant="body2">{dayjs(row.submittedDate).format('MMM D, YYYY')}</Typography>,
  },
  {
    id: 'status',
    label: 'Status',
    minWidth: 130,
    render: (row) => <StatusChip status={CASE_STATUS_KEY[row.status]} />,
  },
];
