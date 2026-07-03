import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import PublishOutlinedIcon from '@mui/icons-material/PublishOutlined';
import { formatCurrencyValue, formatPercent } from '../../../utils/format';

function PricingSimulatorTab({ rule }) {
  const [newPriceInput, setNewPriceInput] = useState(String(rule.currentPrice));

  const newPrice = Number(newPriceInput);
  const isValid = newPriceInput !== '' && !Number.isNaN(newPrice) && newPrice >= 0;
  const difference = isValid ? newPrice - rule.currentPrice : 0;
  const percentChange = isValid && rule.currentPrice > 0 ? (difference / rule.currentPrice) * 100 : null;
  const revenueImpact = isValid ? difference * rule.monthlyVolume : 0;
  const trendColor = difference > 0 ? 'success.main' : difference < 0 ? 'error.main' : 'text.primary';

  return (
    <Stack spacing={3}>
      <Alert severity="info" variant="outlined">
        Preview only — changes here are not saved, and publishing is disabled in this phase.
      </Alert>

      <Stack direction="row" spacing={3}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption" color="text.secondary">
            Current Price
          </Typography>
          <Typography variant="h5" fontWeight={700}>
            {formatCurrencyValue(rule.currentPrice, rule.currency)}
          </Typography>
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
            New Price
          </Typography>
          <TextField
            size="small"
            type="number"
            value={newPriceInput}
            onChange={(event) => setNewPriceInput(event.target.value)}
            slotProps={{ htmlInput: { min: 0, step: 0.5 } }}
            fullWidth
          />
        </Box>
      </Stack>

      <Divider />

      <Stack spacing={2}>
        <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
          <Typography variant="body2" color="text.secondary">
            Difference
          </Typography>
          <Typography variant="body2" fontWeight={700} sx={{ color: trendColor }}>
            {isValid ? `${difference >= 0 ? '+' : ''}${formatCurrencyValue(difference, rule.currency)}` : '—'}
            {percentChange !== null && ` (${formatPercent(percentChange)})`}
          </Typography>
        </Stack>
        <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
          <Typography variant="body2" color="text.secondary">
            Estimated Revenue Impact
          </Typography>
          <Typography variant="body2" fontWeight={700} sx={{ color: trendColor }}>
            {isValid ? `${revenueImpact >= 0 ? '+' : ''}${formatCurrencyValue(revenueImpact, rule.currency)}/mo` : '—'}
          </Typography>
        </Stack>
        <Typography variant="caption" color="text.secondary">
          Based on an average of {rule.monthlyVolume} bookings/month at the current price.
        </Typography>
      </Stack>

      <Button variant="contained" startIcon={<PublishOutlinedIcon />} disabled fullWidth>
        Publish New Price
      </Button>
    </Stack>
  );
}

export default PricingSimulatorTab;
