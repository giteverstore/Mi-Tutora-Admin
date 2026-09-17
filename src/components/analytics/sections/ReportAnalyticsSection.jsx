import Grid from '@mui/material/Grid';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined';
import DashboardStatCard from '../../dashboard/DashboardStatCard';
import SectionCard from '../../dashboard/SectionCard';
import ChartCard from '../../dashboard/ChartCard';
import MetricBarChart from '../MetricBarChart';
import EmptyState from '../../management/EmptyState';
import { chartColors } from '../../../theme/chartColors';

function ReportAnalyticsSection({ reportAnalytics }) {
  const cards = [
    { id: 'open', label: 'Open Reports', value: reportAnalytics.open, icon: ReportProblemOutlinedIcon, color: 'error' },
    { id: 'resolved', label: 'Resolved Reports', value: reportAnalytics.resolved, icon: TaskAltOutlinedIcon, color: 'success' },
  ];

  return (
    <SectionCard title="Report Analytics" sx={{ mb: 3 }}>
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {cards.map((card) => (
          <Grid key={card.id} size={{ xs: 12, sm: 6 }}>
            <DashboardStatCard icon={card.icon} label={card.label} value={String(card.value)} color={card.color} />
          </Grid>
        ))}
      </Grid>
      <ChartCard title="Report Categories" subtitle="Top reasons reported, current filters applied" height={280}>
        {reportAnalytics.categories.length ? (
          <MetricBarChart data={reportAnalytics.categories} xKey="name" yKey="value" color={chartColors.parents} />
        ) : (
          <EmptyState compact title="No reports match the current filters" />
        )}
      </ChartCard>
    </SectionCard>
  );
}

export default ReportAnalyticsSection;
