import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';

// Subtle "this data is Firestore-live" badge — intentionally quiet (no toast,
// no reload, no motion beyond a static dot) per the real-time UX requirement.
function LiveIndicator() {
  return (
    <Tooltip title="Updates automatically as Firestore data changes">
      <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', flexShrink: 0 }}>
        <Box
          sx={(theme) => ({
            width: 7,
            height: 7,
            borderRadius: '50%',
            bgcolor: 'success.main',
            boxShadow: `0 0 0 3px ${theme.palette.success.main}22`,
          })}
        />
        <Typography variant="caption" color="text.secondary">
          Live
        </Typography>
      </Stack>
    </Tooltip>
  );
}

export default LiveIndicator;
