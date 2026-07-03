import Avatar from '@mui/material/Avatar';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import Rating from '@mui/material/Rating';
import StatusChip from '../management/StatusChip';
import dayjs from '../../utils/dayjs';
import { VERIFICATION_STATUS_KEY, ACCOUNT_STATUS_KEY, TIER_KEY } from './tutorStatusMap';

export function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export const tutorTableColumns = [
  {
    id: 'avatar',
    label: '',
    minWidth: 56,
    render: (row) => (
      <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 13 }}>
        {getInitials(row.name)}
      </Avatar>
    ),
  },
  {
    id: 'platformUserId',
    label: 'Tutor ID',
    minWidth: 110,
    render: (row) => (
      <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
        {row.platformUserId}
      </Typography>
    ),
  },
  {
    id: 'name',
    label: 'Name',
    minWidth: 180,
    render: (row) => (
      <Box>
        <Typography variant="body2" fontWeight={600}>
          {row.name || '—'}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {[row.area, row.city].filter(Boolean).join(', ') || '—'}
        </Typography>
      </Box>
    ),
  },
  {
    id: 'category',
    label: 'Category',
    minWidth: 130,
    hideBelow: 'sm',
    render: (row) => (
      <Typography variant="body2">{row.category || '—'}</Typography>
    ),
  },
  {
    id: 'rating',
    label: 'Rating',
    minWidth: 150,
    render: (row) => (
      <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
        <Rating value={row.rating} precision={0.1} readOnly size="small" />
        <Typography variant="body2">{row.rating ? row.rating.toFixed(1) : '—'}</Typography>
      </Stack>
    ),
  },
  {
    id: 'profileCompletion',
    label: 'Profile',
    minWidth: 130,
    hideBelow: 'md',
    render: (row) => (
      <Stack spacing={0.5} sx={{ minWidth: 100 }}>
        <LinearProgress variant="determinate" value={row.profileCompletion} sx={{ height: 6, borderRadius: 3 }} />
        <Typography variant="caption" color="text.secondary">
          {row.profileCompletion}%
        </Typography>
      </Stack>
    ),
  },
  {
    id: 'verificationStatus',
    label: 'Verified',
    minWidth: 120,
    render: (row) => (
      <StatusChip status={VERIFICATION_STATUS_KEY[row.verificationStatus] ?? 'notSubmitted'} />
    ),
  },
  {
    id: 'tier',
    label: 'Tier',
    minWidth: 100,
    hideBelow: 'lg',
    render: (row) => <StatusChip status={TIER_KEY[row.tier] ?? 'standard'} />,
  },
  {
    id: 'accountStatus',
    label: 'Status',
    minWidth: 110,
    render: (row) => (
      <StatusChip status={ACCOUNT_STATUS_KEY[row.accountStatus] ?? 'active'} />
    ),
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
