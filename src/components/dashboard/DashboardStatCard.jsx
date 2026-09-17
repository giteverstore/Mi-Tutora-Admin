import { memo } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { formatPercent } from '../../utils/format';

function DashboardStatCard({ icon: Icon, label, value, change, trend, color = 'primary' }) {
  const hasTrend = typeof change === 'number';
  const isUp = trend === 'up';
  const trendColor = isUp ? 'success' : 'error';

  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: 4,
        },
      }}
    >
      <CardContent>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
          <Box
            sx={(theme) => ({
              width: 44,
              height: 44,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: alpha(theme.palette[color].main, 0.12),
              color: theme.palette[color].main,
            })}
          >
            <Icon fontSize="small" />
          </Box>
          {hasTrend && (
            <Stack
              direction="row"
              spacing={0.5}
              sx={(theme) => ({
                alignItems: 'center',
                color: theme.palette[trendColor].main,
                bgcolor: alpha(theme.palette[trendColor].main, 0.1),
                borderRadius: 1.5,
                px: 0.75,
                py: 0.25,
              })}
            >
              {isUp ? <TrendingUpIcon sx={{ fontSize: 16 }} /> : <TrendingDownIcon sx={{ fontSize: 16 }} />}
              <Typography variant="caption" fontWeight={700}>
                {formatPercent(change)}
              </Typography>
            </Stack>
          )}
        </Stack>
        <Typography variant="h4" fontWeight={700} sx={{ wordBreak: 'break-word' }}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, wordBreak: 'break-word' }}>
          {label}
        </Typography>
      </CardContent>
    </Card>
  );
}

// Rendered in a loop on every summary-card row (Tutors/Families/Reports/
// Verification/Pricing) — memoized since its props are plain primitives.
export default memo(DashboardStatCard);
