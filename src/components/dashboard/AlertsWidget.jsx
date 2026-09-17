import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';
import { alpha } from '@mui/material/styles';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import SectionCard from './SectionCard';
import LiveIndicator from './LiveIndicator';
import LoadingSkeleton from '../management/LoadingSkeleton';

// Configurable thresholds — future: pull from global_config/app
const THRESHOLDS = {
  pendingVerificationsWarning: 5,
};

const SEVERITY_META = {
  critical: { icon: ErrorOutlineIcon, color: 'error', label: 'Critical' },
  warning:  { icon: WarningAmberOutlinedIcon, color: 'warning', label: 'Warning' },
  info:     { icon: InfoOutlinedIcon, color: 'info', label: 'Info' },
};

// liveReports: optional real-time open-reports sample (see useLiveOpenReports).
// Falls back to the periodic dashboard snapshot until the live data arrives —
// every other alert here is intentionally still driven by the periodic snapshot.
export function computeAlerts(data, liveReports) {
  if (!data) return [];
  const { metrics: m, platformStatus: ps, operationsHealth: ops } = data;
  const alerts = [];

  if (ps && !ps.appEnabled) {
    alerts.push({
      id: 'app-disabled',
      severity: 'critical',
      message: 'Platform kill-switch active — the app is completely disabled for all users',
      href: '/settings',
    });
  }

  if (ps?.maintenanceMode) {
    alerts.push({
      id: 'maintenance',
      severity: 'warning',
      message: 'Maintenance mode is active — the app is currently unavailable to users',
      href: '/settings',
    });
  }

  const criticalHighReports = (liveReports ?? ops?.openReportsList ?? []).filter(
    (r) => r.priority === 'critical' || r.priority === 'high',
  );
  if (criticalHighReports.length > 0) {
    alerts.push({
      id: 'critical-reports',
      severity: 'critical',
      message: `${criticalHighReports.length} high-priority report${criticalHighReports.length > 1 ? 's' : ''} require${criticalHighReports.length === 1 ? 's' : ''} immediate attention`,
      href: '/reports',
    });
  }

  if ((m?.pendingVerifications ?? 0) >= THRESHOLDS.pendingVerificationsWarning) {
    alerts.push({
      id: 'pending-verifs',
      severity: 'warning',
      message: `${m.pendingVerifications} tutors are awaiting verification review`,
      href: '/verification',
    });
  }

  if (ps?.featureFlags && !ps.featureFlags.marketplaceEnabled) {
    alerts.push({
      id: 'marketplace-disabled',
      severity: 'warning',
      message: 'Marketplace feature flag is disabled — tutors cannot apply to requests',
      href: '/settings',
    });
  }

  if (ps?.featureFlags && !ps.featureFlags.paymentsEnabled) {
    alerts.push({
      id: 'payments-disabled',
      severity: 'warning',
      message: 'Payments feature flag is disabled — demo booking flow is paused',
      href: '/settings',
    });
  }

  if (ps?.announcementEnabled && ps?.announcementTitle) {
    alerts.push({
      id: 'announcement',
      severity: 'info',
      message: `Active announcement banner: "${ps.announcementTitle}"`,
      href: '/settings',
    });
  }

  // Sort: critical first, warning second, info last
  const order = { critical: 0, warning: 1, info: 2 };
  return alerts.sort((a, b) => (order[a.severity] ?? 2) - (order[b.severity] ?? 2));
}

function AlertRow({ alert }) {
  const navigate = useNavigate();
  const meta = SEVERITY_META[alert.severity] ?? SEVERITY_META.info;
  const Icon = meta.icon;

  return (
    <ButtonBase
      onClick={() => navigate(alert.href)}
      sx={(theme) => ({
        display: 'flex',
        width: '100%',
        textAlign: 'left',
        borderRadius: 1.5,
        px: 1.5,
        py: 1,
        mb: 0.75,
        bgcolor: alpha(theme.palette[meta.color].main, 0.08),
        border: `1px solid ${alpha(theme.palette[meta.color].main, 0.2)}`,
        '&:hover': { bgcolor: alpha(theme.palette[meta.color].main, 0.14) },
        transition: 'background-color 0.15s',
      })}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', width: '100%' }}>
        <Icon sx={(theme) => ({ fontSize: 18, color: theme.palette[meta.color].main, flexShrink: 0 })} />
        <Typography variant="body2" sx={{ flex: 1 }}>
          {alert.message}
        </Typography>
        <ChevronRightIcon sx={{ fontSize: 16, color: 'text.disabled', flexShrink: 0 }} />
      </Stack>
    </ButtonBase>
  );
}

function AlertsWidget({ data, loading, liveReports }) {
  const alerts = computeAlerts(data, liveReports);

  if (loading && !data) {
    return (
      <SectionCard title="Executive Alerts">
        <LoadingSkeleton rows={3} columns={2} />
      </SectionCard>
    );
  }

  return (
    <SectionCard
      title="Executive Alerts"
      subtitle={alerts.length === 0 ? 'All systems normal' : `${alerts.length} item${alerts.length > 1 ? 's' : ''} require attention`}
      action={
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <LiveIndicator />
          {alerts.length > 0 && (
            <Box
              sx={(theme) => ({
                px: 1,
                py: 0.25,
                borderRadius: 99,
                bgcolor: alpha(theme.palette.error.main, 0.1),
              })}
            >
              <Typography variant="caption" fontWeight={700} color="error.main">
                {alerts.filter((a) => a.severity === 'critical').length > 0
                  ? `${alerts.filter((a) => a.severity === 'critical').length} critical`
                  : `${alerts.length} warning${alerts.length > 1 ? 's' : ''}`}
              </Typography>
            </Box>
          )}
        </Stack>
      }
    >
      {alerts.length === 0 ? (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', py: 1 }}>
          <InfoOutlinedIcon sx={{ fontSize: 18, color: 'success.main' }} />
          <Typography variant="body2" color="text.secondary">
            No active alerts — platform is operating normally.
          </Typography>
        </Stack>
      ) : (
        <Box sx={{ pt: 0.5 }}>
          {alerts.map((alert) => (
            <AlertRow key={alert.id} alert={alert} />
          ))}
        </Box>
      )}
    </SectionCard>
  );
}

export default AlertsWidget;
