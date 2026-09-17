import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import ChartCard from '../../dashboard/ChartCard';
import MetricBarChart from '../MetricBarChart';
import EmptyState from '../../management/EmptyState';
import { chartColors } from '../../../theme/chartColors';

function CategoryDistributionSection({ categoryDistribution }) {
  const { tutorCounts, requestCounts } = categoryDistribution;

  return (
    <Grid container spacing={3} sx={{ mb: 3 }}>
      <Grid size={{ xs: 12, md: 6 }}>
        <ChartCard title="Tutor Category Distribution" subtitle="School, Programming, Languages, Competitive Exams, International Curriculum">
          <MetricBarChart data={tutorCounts} xKey="name" yKey="value" color={chartColors.tutors} />
        </ChartCard>
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <ChartCard title="Tuition Request Demand by Category" subtitle="Students/requests only use School, Programming, Languages today">
          {requestCounts.length ? (
            <MetricBarChart data={requestCounts} xKey="name" yKey="value" color={chartColors.students} />
          ) : (
            <EmptyState compact title="No tuition requests match the current filters" />
          )}
        </ChartCard>
      </Grid>
      <Grid size={{ xs: 12 }}>
        <Typography variant="caption" color="text.secondary">
          Competitive Exams and International Curriculum are only tracked on tutor profiles in the current schema —
          student and tuition request records don't carry those two category values yet.
        </Typography>
      </Grid>
    </Grid>
  );
}

export default CategoryDistributionSection;
