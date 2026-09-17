import Grid from '@mui/material/Grid';
import ChartCard from '../../dashboard/ChartCard';
import MetricBarChart from '../MetricBarChart';
import EmptyState from '../../management/EmptyState';
import { chartColors } from '../../../theme/chartColors';

function ClassDistributionSection({ classDistribution }) {
  return (
    <Grid container spacing={3} sx={{ mb: 3 }}>
      <Grid size={{ xs: 12 }}>
        <ChartCard title="Class Distribution" subtitle="Student count by class level" height={340}>
          {classDistribution.length ? (
            <MetricBarChart data={classDistribution} xKey="name" yKey="value" color={chartColors.students} />
          ) : (
            <EmptyState compact title="No students match the current filters" />
          )}
        </ChartCard>
      </Grid>
    </Grid>
  );
}

export default ClassDistributionSection;
