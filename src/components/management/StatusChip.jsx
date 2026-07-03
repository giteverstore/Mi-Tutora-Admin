import Chip from '@mui/material/Chip';
import { alpha } from '@mui/material/styles';

// Generic status vocabulary shared by any entity (tutors, parents, students,
// reports, verification, pricing...). Callers may override label/color per
// status via the `overrides` prop instead of teaching this component new
// entity-specific statuses.
const DEFAULT_STATUS_STYLES = {
  active: { color: 'success', label: 'Active' },
  verified: { color: 'success', label: 'Verified' },
  approved: { color: 'success', label: 'Approved' },
  completed: { color: 'success', label: 'Completed' },
  pending: { color: 'warning', label: 'Pending' },
  unverified: { color: 'warning', label: 'Unverified' },
  inReview: { color: 'warning', label: 'In Review' },
  underReview: { color: 'warning', label: 'Under Review' },
  needsReupload: { color: 'warning', label: 'Needs Re-upload' },
  resolved: { color: 'success', label: 'Resolved' },
  suspended: { color: 'error', label: 'Suspended' },
  terminated: { color: 'error', label: 'Terminated' },
  rejected: { color: 'error', label: 'Rejected' },
  premium: { color: 'secondary', label: 'Premium' },
  standard: { color: 'default', label: 'Standard' },
  inactive: { color: 'default', label: 'Inactive' },
  notSubmitted: { color: 'default', label: 'Not Submitted' },
};

function StatusChip({ status, label, overrides, size = 'small' }) {
  const meta = { ...DEFAULT_STATUS_STYLES, ...overrides }[status] ?? { color: 'default', label: status };
  const resolvedLabel = label ?? meta.label;

  if (meta.color === 'default') {
    return <Chip label={resolvedLabel} size={size} variant="outlined" sx={{ fontWeight: 600 }} />;
  }

  return (
    <Chip
      label={resolvedLabel}
      size={size}
      sx={(theme) => ({
        fontWeight: 600,
        bgcolor: alpha(theme.palette[meta.color].main, 0.12),
        color: theme.palette[meta.color].main,
      })}
    />
  );
}

export default StatusChip;
