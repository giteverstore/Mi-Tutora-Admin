import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';

// compact: tighter spacing/smaller icon+title for use inside dashboard widgets
// and other small containers, instead of the full-page table/list treatment.
function EmptyState({ icon: Icon = InboxOutlinedIcon, title = 'Nothing here yet', description, action, compact = false }) {
  return (
    <Stack
      spacing={compact ? 0.75 : 1.5}
      sx={{ alignItems: 'center', textAlign: 'center', py: compact ? 3 : 8, px: 2 }}
      role="status"
    >
      <Icon sx={{ fontSize: compact ? 26 : 44, color: 'text.secondary' }} aria-hidden="true" />
      <Typography variant={compact ? 'body2' : 'subtitle1'} fontWeight={700}>
        {title}
      </Typography>
      {description && (
        <Typography variant={compact ? 'caption' : 'body2'} color="text.secondary" sx={{ maxWidth: 360 }}>
          {description}
        </Typography>
      )}
      {action}
    </Stack>
  );
}

export default EmptyState;
