import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Skeleton from '@mui/material/Skeleton';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutlined';
import SectionCard from './SectionCard';

const H = 3600_000;
const DAY = 24 * H;

const SLA_METRICS = [
  {
    id: 'oldestPendingVerif',
    label: 'Oldest Pending Verification',
    field: 'oldestPendingVerifMs',
    warningMs: DAY,
    criticalMs: 3 * DAY,
    unit: 'waiting',
  },
  {
    id: 'oldestOpenReport',
    label: 'Oldest Open Report',
    field: 'oldestOpenReportMs',
    warningMs: 2 * DAY,
    criticalMs: 7 * DAY,
    unit: 'open',
  },
  {
    id: 'oldestPendingDemo',
    label: 'Oldest Pending Demo',
    field: 'oldestPendingDemoMs',
    warningMs: 7 * DAY,
    criticalMs: 14 * DAY,
    unit: 'pending',
  },
  {
    id: 'avgVerifTime',
    label: 'Avg Verification Turnaround',
    field: 'avgVerifTimeMs',
    warningMs: 2 * DAY,
    criticalMs: 5 * DAY,
    unit: 'avg',
  },
  {
    id: 'avgReportResolution',
    label: 'Avg Report Resolution Time',
    field: 'avgReportResolutionMs',
    warningMs: 3 * DAY,
    criticalMs: 7 * DAY,
    unit: 'avg',
  },
];

function slaStatus(ms, warningMs, criticalMs) {
  if (ms === null) return 'none';
  if (ms > criticalMs) return 'critical';
  if (ms > warningMs) return 'warning';
  return 'healthy';
}

function formatAge(ms) {
  if (ms === null) return '—';
  const minutes = Math.round(ms / 60_000);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(ms / H);
  if (hours < 24) return `${hours}h`;
  const days = Math.round(ms / DAY);
  return `${days} day${days !== 1 ? 's' : ''}`;
}

const STATUS_META = {
  healthy:  { icon: CheckCircleOutlinedIcon,    color: 'success', label: 'Healthy' },
  warning:  { icon: WarningAmberOutlinedIcon,   color: 'warning', label: 'Warning' },
  critical: { icon: ErrorOutlineIcon,           color: 'error',   label: 'Critical' },
  none:     { icon: RemoveCircleOutlineIcon,    color: 'action',  label: 'No data' },
};

function SlaRow({ metric, sla, loading }) {
  const ms = sla?.[metric.field] ?? null;
  const status = loading ? 'none' : slaStatus(ms, metric.warningMs, metric.criticalMs);
  const meta = STATUS_META[status];
  const Icon = meta.icon;

  const colorKey = meta.color === 'action' ? null : meta.color;

  return (
    <Tooltip
      title={colorKey ? `SLA threshold: warning >${Math.round(metric.warningMs / DAY)}d, critical >${Math.round(metric.criticalMs / DAY)}d` : ''}
      placement="right"
    >
      <Stack
        direction="row"
        spacing={1.5}
        sx={{ alignItems: 'center', py: 0.875, borderBottom: '1px solid', borderColor: 'divider' }}
      >
        <Box
          sx={(theme) => ({
            width: 32,
            height: 32,
            borderRadius: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            bgcolor: colorKey ? alpha(theme.palette[colorKey].main, 0.1) : theme.palette.action.hover,
          })}
        >
          <Icon
            sx={(theme) => ({
              fontSize: 16,
              color: colorKey ? theme.palette[colorKey].main : theme.palette.text.disabled,
            })}
          />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" color="text.secondary" noWrap>
            {metric.label}
          </Typography>
        </Box>
        {loading ? (
          <Skeleton width={60} height={16} />
        ) : (
          <Typography
            variant="body2"
            fontWeight={700}
            sx={(theme) => ({
              color: colorKey ? theme.palette[colorKey].main : theme.palette.text.disabled,
              flexShrink: 0,
            })}
          >
            {formatAge(ms)}
          </Typography>
        )}
      </Stack>
    </Tooltip>
  );
}

function SlaWidget({ sla, loading }) {
  return (
    <SectionCard
      title="SLA Monitoring"
      subtitle="Turnaround times across verification, reports and demos"
    >
      {SLA_METRICS.map((metric) => (
        <SlaRow key={metric.id} metric={metric} sla={sla} loading={loading && !sla} />
      ))}
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
        Oldest values are sampled from recent documents. Averages from last 20 resolved records.
      </Typography>
    </SectionCard>
  );
}

export default SlaWidget;
