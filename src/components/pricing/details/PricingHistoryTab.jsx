import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingFlatOutlinedIcon from '@mui/icons-material/TrendingFlatOutlined';
import { formatCurrencyValue } from '../../../utils/format';
import dayjs from '../../../utils/dayjs';
import EmptyState from '../../management/EmptyState';

function HistoryTrendIcon({ oldPrice, newPrice }) {
  if (newPrice > oldPrice) return <TrendingUpIcon fontSize="small" sx={{ color: 'success.main' }} />;
  if (newPrice < oldPrice) return <TrendingDownIcon fontSize="small" sx={{ color: 'error.main' }} />;
  return <TrendingFlatOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />;
}

function PricingHistoryTab({ rule }) {
  if (rule.history.length === 0) {
    return <EmptyState title="No price changes yet" description="This rule has not been modified since it was created." />;
  }

  return (
    <Stack spacing={0}>
      {rule.history.map((entry, index) => (
        <Box key={entry.id}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start', py: 1.5 }}>
            <HistoryTrendIcon oldPrice={entry.oldPrice} newPrice={entry.newPrice} />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography variant="body2" fontWeight={600}>
                {formatCurrencyValue(entry.oldPrice, entry.currency)} → {formatCurrencyValue(entry.newPrice, entry.currency)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {entry.reason} · {entry.changedBy}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {dayjs(entry.date).format('MMM D, YYYY · h:mm A')}
              </Typography>
            </Box>
          </Stack>
          {index < rule.history.length - 1 && <Divider />}
        </Box>
      ))}
    </Stack>
  );
}

export default PricingHistoryTab;
