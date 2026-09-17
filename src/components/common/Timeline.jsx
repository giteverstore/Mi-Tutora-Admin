import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import EmptyState from '../management/EmptyState';
import dayjs from '../../utils/dayjs';

/**
 * Reusable vertical timeline. All entity detail pages should reuse this.
 *
 * Event shape:
 *   id:          string
 *   title:       string
 *   description: string (optional)
 *   date:        string | Date (optional) — ISO string or Date
 *   icon:        React.ComponentType (optional) — MUI icon
 *   color:       'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'default'
 */
function TimelineEvent({ event, isLast }) {
  const Icon = event.icon;
  const colorMap = {
    primary: 'primary.main',
    secondary: 'secondary.main',
    success: 'success.main',
    warning: 'warning.main',
    error: 'error.main',
    info: 'info.main',
    default: 'text.disabled',
  };
  const dotColor = colorMap[event.color ?? 'default'] ?? 'text.disabled';

  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
      {/* Dot + connector column */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
        <Box
          sx={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: dotColor,
            color: 'white',
            flexShrink: 0,
          }}
        >
          {Icon ? <Icon sx={{ fontSize: 14 }} /> : null}
        </Box>
        {!isLast && (
          <Box
            sx={{
              width: 2,
              flexGrow: 1,
              bgcolor: 'divider',
              mt: 0.5,
              mb: 0,
              minHeight: 20,
            }}
          />
        )}
      </Box>

      {/* Content column */}
      <Box sx={{ pb: isLast ? 0 : 2.5, pt: 0.25, flexGrow: 1, minWidth: 0 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'baseline', mb: 0.25, flexWrap: 'wrap' }}>
          <Typography variant="body2" fontWeight={600}>
            {event.title}
          </Typography>
          {event.date && (
            <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto', flexShrink: 0 }}>
              {dayjs(event.date).format('MMM D, YYYY · h:mm A')}
            </Typography>
          )}
        </Stack>
        {event.description && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
            {event.description}
          </Typography>
        )}
      </Box>
    </Stack>
  );
}

function Timeline({ events = [], emptyMessage = 'No activity recorded.', emptyIcon = HistoryOutlinedIcon }) {
  if (events.length === 0) {
    return <EmptyState compact icon={emptyIcon} title={emptyMessage} />;
  }

  return (
    <Box>
      {events.map((event, index) => (
        <TimelineEvent key={event.id} event={event} isLast={index === events.length - 1} />
      ))}
    </Box>
  );
}

export default Timeline;
