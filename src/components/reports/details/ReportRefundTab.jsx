import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import Chip from '@mui/material/Chip';
import CurrencyRupeeOutlinedIcon from '@mui/icons-material/CurrencyRupeeOutlined';
import { formatCurrencyValue } from '../../../utils/format';

function ReportRefundTab({ item }) {
  const hasRefund = item.refund.amount > 0;

  return (
    <Stack spacing={3}>
      <Stack spacing={2}>
        <Box>
          <Typography variant="caption" color="text.secondary">
            Refund Amount
          </Typography>
          <Typography variant="h5" fontWeight={700}>
            {hasRefund ? formatCurrencyValue(item.refund.amount, 'INR') : '—'}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            Refund Status
          </Typography>
          <Chip label={item.refund.status} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
        </Box>
      </Stack>
      <Tooltip title="Refund processing is not available in this preview">
        <span>
          <Button variant="contained" startIcon={<CurrencyRupeeOutlinedIcon />} disabled fullWidth>
            Process Refund
          </Button>
        </span>
      </Tooltip>
      <Typography variant="caption" color="text.secondary">
        This is a placeholder. Refunds will be processed once payments are connected to a live backend.
      </Typography>
    </Stack>
  );
}

export default ReportRefundTab;
