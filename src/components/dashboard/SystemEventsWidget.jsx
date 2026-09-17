import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import RefreshIcon from '@mui/icons-material/Refresh';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import SectionCard from './SectionCard';
import EntityTable from '../management/EntityTable';
import StatusChip from '../management/StatusChip';
import { useSystemEvents } from '../../hooks/useSystemEvents';
import dayjs from '../../utils/dayjs';

const STATUS_OVERRIDES = {
  healthy: { color: 'success', label: 'Healthy' },
  warning: { color: 'warning', label: 'Warning' },
  critical: { color: 'error', label: 'Critical' },
  unknown: { color: 'default', label: 'Unknown' },
};

const STATUS_ICONS = {
  healthy: { icon: CheckCircleOutlinedIcon, color: 'success.main' },
  warning: { icon: WarningAmberOutlinedIcon, color: 'warning.main' },
  critical: { icon: ErrorOutlinedIcon, color: 'error.main' },
  unknown: { icon: HelpOutlineOutlinedIcon, color: 'text.disabled' },
};

const COLUMNS = [
  {
    id: 'status',
    label: 'Status',
    render: (row) => {
      const meta = STATUS_ICONS[row.status] ?? STATUS_ICONS.unknown;
      const Icon = meta.icon;
      return (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Icon sx={{ fontSize: 18, color: meta.color }} />
          <StatusChip status={row.status} overrides={STATUS_OVERRIDES} />
        </Stack>
      );
    },
  },
  {
    id: 'label',
    label: 'Service',
    render: (row) => (
      <Typography variant="body2" fontWeight={600}>
        {row.label}
      </Typography>
    ),
  },
  {
    id: 'description',
    label: 'Description',
    render: (row) => (
      <Typography variant="body2" color="text.secondary">
        {row.message === 'Integration Pending' ? row.description : row.message}
      </Typography>
    ),
  },
  {
    id: 'checkedAt',
    label: 'Last Checked',
    render: (row) => (
      <Typography variant="body2" color="text.secondary">
        {row.checkedAt ? dayjs(row.checkedAt).format('MMM D, YYYY h:mm A') : 'Integration Pending'}
      </Typography>
    ),
  },
];

function SystemEventsWidget() {
  const { events, loading, error, refresh } = useSystemEvents();

  const action = (
    <Tooltip title="Re-run checks">
      <IconButton size="small" onClick={refresh} disabled={loading}>
        <RefreshIcon sx={{ fontSize: 16 }} />
      </IconButton>
    </Tooltip>
  );

  if (error) {
    return (
      <SectionCard title="System Events" subtitle="Platform infrastructure status" action={action}>
        <Typography variant="body2" color="error.main">Failed to run system checks.</Typography>
      </SectionCard>
    );
  }

  return (
    <SectionCard title="System Events" subtitle="Platform infrastructure status" action={action}>
      <EntityTable
        columns={COLUMNS}
        rows={events}
        getRowId={(row) => row.key}
        loading={loading && events.length === 0}
      />
    </SectionCard>
  );
}

export default SystemEventsWidget;
