import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import StatusChip from '../management/StatusChip';
import { DOC_STATUS_KEY, CASE_STATUS_KEY } from './verificationStatusMap';
import dayjs from '../../utils/dayjs';

function getInitials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export const verificationTableColumns = [
  {
    id: 'tutor',
    label: 'Tutor',
    minWidth: 200,
    render: (row) => (
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 13 }}>{getInitials(row.tutorName)}</Avatar>
        <Box>
          <Typography variant="body2" fontWeight={600}>
            {row.tutorName}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {row.email}
          </Typography>
        </Box>
      </Stack>
    ),
  },
  {
    id: 'tutorId',
    label: 'Tutor ID',
    minWidth: 100,
    hideBelow: 'sm',
    render: (row) => (
      <Typography variant="body2" color="text.secondary">
        {row.tutorId}
      </Typography>
    ),
  },
  {
    id: 'panStatus',
    label: 'PAN Status',
    minWidth: 130,
    render: (row) => <StatusChip status={DOC_STATUS_KEY[row.panStatus]} />,
  },
  {
    id: 'aadhaarStatus',
    label: 'Aadhaar Status',
    minWidth: 130,
    render: (row) => <StatusChip status={DOC_STATUS_KEY[row.aadhaarStatus]} />,
  },
  {
    id: 'profileCompletion',
    label: 'Profile Completion',
    minWidth: 140,
    hideBelow: 'md',
    render: (row) => (
      <Stack spacing={0.5} sx={{ minWidth: 110 }}>
        <LinearProgress variant="determinate" value={row.profileCompletion} sx={{ height: 6, borderRadius: 3 }} />
        <Typography variant="caption" color="text.secondary">
          {row.profileCompletion}%
        </Typography>
      </Stack>
    ),
  },
  {
    id: 'submittedDate',
    label: 'Submitted Date',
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

export { getInitials };
