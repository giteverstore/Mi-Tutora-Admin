import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedOutlinedIcon from '@mui/icons-material/RadioButtonUncheckedOutlined';

function VerificationCompletionTab({ item }) {
  return (
    <Stack spacing={3}>
      <Box>
        <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
          <Typography variant="subtitle2" fontWeight={700}>
            Overall Completion
          </Typography>
          <Typography variant="subtitle2" fontWeight={700}>
            {item.profileCompletion}%
          </Typography>
        </Stack>
        <LinearProgress variant="determinate" value={item.profileCompletion} sx={{ height: 8, borderRadius: 4 }} />
      </Box>
      <Stack spacing={2}>
        {item.completionChecklist.map((check) => (
          <Stack key={check.id} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            {check.complete ? (
              <CheckCircleIcon fontSize="small" sx={{ color: 'success.main' }} />
            ) : (
              <RadioButtonUncheckedOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
            )}
            <Typography variant="body2" color={check.complete ? 'text.primary' : 'text.secondary'}>
              {check.label}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}

export default VerificationCompletionTab;
