import Grid from '@mui/material/Grid';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import SellOutlinedIcon from '@mui/icons-material/SellOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import MoneyOffOutlinedIcon from '@mui/icons-material/MoneyOffOutlined';
import DashboardStatCard from '../../dashboard/DashboardStatCard';
import ChartCard from '../../dashboard/ChartCard';
import PieChartCard from '../../dashboard/PieChartCard';
import RevenueTrendChart from '../../dashboard/RevenueTrendChart';
import MetricBarChart from '../MetricBarChart';
import { formatCurrency } from '../../../utils/format';
import { pieColors, chartColors } from '../../../theme/chartColors';

function RevenueSection({ data }) {
  const { cards, revenueTrend, revenueByCategory, revenueByCity } = data;

  const summaryCards = [
    { id: 'unlockRevenue', label: 'Unlock Revenue', value: formatCurrency(cards.unlockRevenue), icon: PaymentsOutlinedIcon, color: 'success' },
    { id: 'averageLeadPrice', label: 'Average Lead Price', value: formatCurrency(cards.averageLeadPrice), icon: SellOutlinedIcon, color: 'primary' },
    {
      id: 'topCategory',
      label: 'Revenue by Category',
      value: `${cards.topCategory.name} · ${formatCurrency(cards.topCategory.value)}`,
      icon: CategoryOutlinedIcon,
      color: 'secondary',
    },
    { id: 'refundAmount', label: 'Refund Amount', value: formatCurrency(cards.refundAmount), icon: MoneyOffOutlinedIcon, color: 'error' },
  ];

  return (
    <>
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {summaryCards.map((card) => (
          <Grid key={card.id} size={{ xs: 12, sm: 6, md: 3 }}>
            <DashboardStatCard icon={card.icon} label={card.label} value={card.value} color={card.color} />
          </Grid>
        ))}
      </Grid>
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Revenue Trend" subtitle="Last 12 months">
            <RevenueTrendChart data={revenueTrend} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <PieChartCard
            title="Revenue by Category"
            data={revenueByCategory}
            colors={pieColors}
            valueFormatter={formatCurrency}
          />
        </Grid>
      </Grid>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12 }}>
          <ChartCard title="Revenue by City" subtitle="All cities, highest first" height={340}>
            <MetricBarChart data={revenueByCity} xKey="city" yKey="value" color={chartColors.revenue} valueFormatter={formatCurrency} />
          </ChartCard>
        </Grid>
      </Grid>
    </>
  );
}

export default RevenueSection;
