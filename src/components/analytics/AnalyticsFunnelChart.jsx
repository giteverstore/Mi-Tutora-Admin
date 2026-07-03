import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { formatNumber } from '../../utils/format';

// Custom rather than Recharts' Funnel/FunnelChart: a simple proportional
// bar gives full control over the per-stage drop-off label and shrinks
// reliably on narrow viewports, without fighting a chart type the rest of
// the app doesn't use elsewhere yet.
function AnalyticsFunnelChart({ stages }) {
  const maxValue = stages[0]?.value || 1;

  return (
    <Stack spacing={2}>
      {stages.map((stage, index) => {
        const widthPercent = Math.max(8, Math.round((stage.value / maxValue) * 100));
        const previous = stages[index - 1];
        const dropOff = previous ? pctOf(stage.value, previous.value) : null;

        return (
          <Box key={stage.stage}>
            <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="body2" fontWeight={600}>
                {stage.stage}
              </Typography>
              <Stack direction="row" spacing={1.5}>
                {dropOff !== null && (
                  <Typography variant="caption" color="text.secondary">
                    {dropOff}% of previous
                  </Typography>
                )}
                <Typography variant="body2" fontWeight={700}>
                  {formatNumber(stage.value)}
                </Typography>
              </Stack>
            </Stack>
            <Box sx={(theme) => ({ height: 28, borderRadius: 1, bgcolor: alpha(theme.palette.primary.main, 0.08) })}>
              <Box
                sx={(theme) => ({
                  height: '100%',
                  width: `${widthPercent}%`,
                  borderRadius: 1,
                  bgcolor: theme.palette.primary.main,
                  opacity: 0.45 + (index / (stages.length - 1)) * 0.55,
                  transition: 'width 0.3s ease',
                })}
              />
            </Box>
          </Box>
        );
      })}
    </Stack>
  );
}

function pctOf(value, base) {
  return base === 0 ? 0 : Math.round((value / base) * 100);
}

export default AnalyticsFunnelChart;
