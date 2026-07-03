import Grid from '@mui/material/Grid';
import StarRateOutlinedIcon from '@mui/icons-material/StarRateOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import FamilyRestroomOutlinedIcon from '@mui/icons-material/FamilyRestroomOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import DashboardStatCard from '../../dashboard/DashboardStatCard';
import ChartCard from '../../dashboard/ChartCard';
import MetricBarChart from '../MetricBarChart';
import { formatNumber } from '../../../utils/format';
import { palette } from '../../../theme/palette';

function QualitySection({ data }) {
  const { cards, ratingDistribution, categoryPerformance } = data;

  const summaryCards = [
    { id: 'averageRating', label: 'Average Rating', value: `${cards.averageRating} / 5`, icon: StarRateOutlinedIcon, color: 'warning' },
    { id: 'demoSuccessRate', label: 'Demo Success Rate', value: `${cards.demoSuccessRate}%`, icon: EventAvailableOutlinedIcon, color: 'success' },
    { id: 'cancellationRate', label: 'Cancellation Rate', value: `${cards.cancellationRate}%`, icon: CancelOutlinedIcon, color: 'error' },
    { id: 'repeatFamilies', label: 'Repeat Families', value: formatNumber(cards.repeatFamilies), icon: FamilyRestroomOutlinedIcon, color: 'info' },
    { id: 'repeatTutors', label: 'Repeat Tutors', value: formatNumber(cards.repeatTutors), icon: SchoolOutlinedIcon, color: 'primary' },
  ];

  return (
    <>
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {summaryCards.map((card) => (
          <Grid key={card.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <DashboardStatCard icon={card.icon} label={card.label} value={card.value} color={card.color} />
          </Grid>
        ))}
      </Grid>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Rating Distribution" subtitle="Sessions rated in this period">
            <MetricBarChart data={ratingDistribution} xKey="name" yKey="value" color={palette.warning.main} valueFormatter={formatNumber} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Category Performance" subtitle="Average rating by teaching category">
            <MetricBarChart
              data={categoryPerformance}
              xKey="name"
              yKey="value"
              color={palette.secondary.main}
              valueFormatter={(value) => `${value} / 5`}
            />
          </ChartCard>
        </Grid>
      </Grid>
    </>
  );
}

export default QualitySection;
