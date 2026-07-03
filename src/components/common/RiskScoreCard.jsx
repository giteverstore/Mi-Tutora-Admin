import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import DangerousOutlinedIcon from '@mui/icons-material/DangerousOutlined';

const LEVEL_CONFIG = {
  low: {
    color: 'success',
    label: 'Low Risk',
    icon: ShieldOutlinedIcon,
  },
  medium: {
    color: 'warning',
    label: 'Medium Risk',
    icon: WarningAmberOutlinedIcon,
  },
  high: {
    color: 'error',
    label: 'High Risk',
    icon: ErrorOutlineOutlinedIcon,
  },
  critical: {
    color: 'error',
    label: 'Critical Risk',
    icon: DangerousOutlinedIcon,
  },
};

const WEIGHT_COLOR = {
  high: 'error.main',
  medium: 'warning.main',
  low: 'text.secondary',
};

/**
 * Displays a derived risk score with contributing factors.
 * Designed so future AI scoring requires no UI changes — just pass a different score/level/factors.
 *
 * Props:
 *   score   number 0–100
 *   level   'low' | 'medium' | 'high' | 'critical'
 *   factors [{ label, value, weight: 'low' | 'medium' | 'high', tooltip? }]
 *   title   optional override for card title (default 'Risk Score')
 */
function RiskScoreCard({ score = 0, level = 'low', factors = [], title = 'Risk Score' }) {
  const config = LEVEL_CONFIG[level] ?? LEVEL_CONFIG.low;
  const Icon = config.icon;

  return (
    <Card
      elevation={0}
      sx={(theme) => ({
        border: `1px solid ${theme.palette.divider}`,
        borderLeft: `4px solid ${theme.palette[config.color].main}`,
      })}
    >
      <CardContent>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: factors.length > 0 ? 2 : 0 }}>
          <Box sx={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
            <CircularProgress
              variant="determinate"
              value={score}
              color={config.color}
              size={64}
              thickness={5}
            />
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography variant="subtitle1" fontWeight={700} color={`${config.color}.main`}>
                {score}
              </Typography>
            </Box>
          </Box>

          <Box>
            <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', mb: 0.25 }}>
              <Icon sx={{ fontSize: 18, color: `${config.color}.main` }} />
              <Typography variant="subtitle2" fontWeight={700} color={`${config.color}.main`}>
                {config.label}
              </Typography>
            </Stack>
            <Typography variant="caption" color="text.secondary">
              {title}
            </Typography>
          </Box>
        </Stack>

        {factors.length > 0 && (
          <>
            <Divider sx={{ mb: 1.5 }} />
            <Stack spacing={1}>
              {factors.map((factor) => (
                <Stack key={factor.label} direction="row" sx={{ alignItems: 'baseline', justifyContent: 'space-between' }}>
                  <Tooltip title={factor.tooltip ?? ''} placement="left" disableHoverListener={!factor.tooltip}>
                    <Typography
                      variant="caption"
                      color={WEIGHT_COLOR[factor.weight ?? 'low']}
                      sx={{ cursor: factor.tooltip ? 'help' : 'default' }}
                    >
                      {factor.label}
                    </Typography>
                  </Tooltip>
                  <Typography
                    variant="caption"
                    fontWeight={600}
                    sx={(theme) => ({
                      color: factor.weight === 'high'
                        ? theme.palette.error.main
                        : factor.weight === 'medium'
                          ? theme.palette.warning.main
                          : theme.palette.text.primary,
                      bgcolor: factor.weight === 'high'
                        ? alpha(theme.palette.error.main, 0.08)
                        : 'transparent',
                      px: factor.weight === 'high' ? 0.5 : 0,
                      borderRadius: 0.5,
                    })}
                  >
                    {String(factor.value)}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default RiskScoreCard;
