import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import { alpha } from '@mui/material/styles';
import TodayOutlinedIcon from '@mui/icons-material/TodayOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import CurrencyExchangeOutlinedIcon from '@mui/icons-material/CurrencyExchangeOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import SectionCard from './SectionCard';

const REVENUE_CARDS = [
  {
    id: 'today-revenue',
    label: "Today's Revenue",
    icon: TodayOutlinedIcon,
    color: 'success',
  },
  {
    id: 'monthly-revenue',
    label: 'Monthly Revenue',
    icon: CalendarMonthOutlinedIcon,
    color: 'primary',
  },
  {
    id: 'pending-refunds',
    label: 'Pending Refunds',
    icon: CurrencyExchangeOutlinedIcon,
    color: 'warning',
  },
  {
    id: 'completed-refunds',
    label: 'Completed Refunds',
    icon: CheckCircleOutlinedIcon,
    color: 'info',
  },
];

function RevenuePlaceholderCard({ card }) {
  const Icon = card.icon;
  return (
    <Box
      sx={(theme) => ({
        p: 2,
        borderRadius: 2,
        border: `1px dashed ${theme.palette.divider}`,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 1,
      })}
    >
      <Box
        sx={(theme) => ({
          width: 40,
          height: 40,
          borderRadius: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: alpha(theme.palette[card.color].main, 0.1),
        })}
      >
        <Icon sx={(theme) => ({ fontSize: 20, color: theme.palette[card.color].main })} />
      </Box>
      <Typography variant="body2" fontWeight={600} color="text.secondary">
        {card.label}
      </Typography>
      <Typography variant="h5" fontWeight={700} color="text.disabled">
        ₹ —
      </Typography>
    </Box>
  );
}

function RevenuePlaceholder() {
  return (
    <SectionCard
      title="Revenue Overview"
      subtitle="Payment integration pending"
      action={
        <Chip
          label="Razorpay Pending"
          size="small"
          variant="outlined"
          color="warning"
        />
      }
    >
      <Grid container spacing={2} sx={{ mb: 1.5 }}>
        {REVENUE_CARDS.map((card) => (
          <Grid key={card.id} size={{ xs: 6, md: 3 }}>
            <RevenuePlaceholderCard card={card} />
          </Grid>
        ))}
      </Grid>
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: 'center', p: 1.5, borderRadius: 1.5, bgcolor: 'action.hover' }}
      >
        <Typography variant="body2" color="text.secondary">
          Revenue data will be available after Razorpay integration (F3 Phase 3B). Cards are prepared
          and will populate automatically when the payment gateway is connected.
        </Typography>
      </Stack>
    </SectionCard>
  );
}

export default RevenuePlaceholder;
