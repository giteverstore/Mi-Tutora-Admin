import Chip from '@mui/material/Chip';
import { alpha } from '@mui/material/styles';

// Generic priority vocabulary shared by any entity that needs a severity
// scale (reports today; disputes, support tickets, escalations tomorrow).
// Critical is rendered solid/filled rather than tinted so it reads as
// meaningfully more urgent than High at a glance, not just "another red".
const PRIORITY_STYLES = {
  low: { color: 'info', label: 'Low' },
  medium: { color: 'warning', label: 'Medium' },
  high: { color: 'error', label: 'High' },
  critical: { color: 'error', label: 'Critical', filled: true },
};

function PriorityChip({ priority, label, size = 'small' }) {
  const meta = PRIORITY_STYLES[priority] ?? { color: 'default', label: priority };
  const resolvedLabel = label ?? meta.label;

  if (meta.color === 'default') {
    return <Chip label={resolvedLabel} size={size} variant="outlined" sx={{ fontWeight: 600 }} />;
  }

  if (meta.filled) {
    return (
      <Chip
        label={resolvedLabel}
        size={size}
        sx={(theme) => ({
          fontWeight: 700,
          bgcolor: theme.palette[meta.color].main,
          color: theme.palette[meta.color].contrastText,
        })}
      />
    );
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

export default PriorityChip;
