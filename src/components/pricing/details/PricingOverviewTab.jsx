import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TagOutlinedIcon from '@mui/icons-material/TagOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import UpdateOutlinedIcon from '@mui/icons-material/UpdateOutlined';
import InfoRow from '../../common/InfoRow';
import StatusChip from '../../management/StatusChip';
import { formatCurrencyValue, formatNumber } from '../../../utils/format';
import dayjs from '../../../utils/dayjs';

function PricingOverviewTab({ rule }) {
  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Typography variant="subtitle2" fontWeight={700}>
          Status
        </Typography>
        <StatusChip status={rule.enabled ? 'active' : 'inactive'} label={rule.enabled ? 'Enabled' : 'Disabled'} />
      </Stack>
      <Stack spacing={2}>
        <InfoRow icon={TagOutlinedIcon} label="Pricing Key" value={rule.pricingKey} />
        <InfoRow icon={CategoryOutlinedIcon} label="Teaching Category" value={rule.category} />
        <InfoRow
          icon={AttachMoneyOutlinedIcon}
          label="Current Price"
          value={`${formatCurrencyValue(rule.currentPrice, rule.currency)} (${rule.currency})`}
        />
        <InfoRow
          icon={BarChartOutlinedIcon}
          label="Avg. Monthly Volume"
          value={`${formatNumber(rule.monthlyVolume)} bookings/month`}
        />
        <InfoRow
          icon={UpdateOutlinedIcon}
          label="Last Updated"
          value={rule.updatedAt ? dayjs(rule.updatedAt).format('MMMM D, YYYY · h:mm A') : '—'}
        />
      </Stack>
      <Box>
        <Typography variant="caption" color="text.secondary">
          Display Name
        </Typography>
        <Typography variant="body2">{rule.displayName}</Typography>
      </Box>
    </Stack>
  );
}

export default PricingOverviewTab;
