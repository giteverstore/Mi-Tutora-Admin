import Grid from '@mui/material/Grid';
import PieChartCard from '../../dashboard/PieChartCard';
import EmptyState from '../../management/EmptyState';
import { pieColors } from '../../../theme/chartColors';

function BoardDistributionSection({ boardDistribution }) {
  return (
    <Grid container spacing={3} sx={{ mb: 3 }}>
      <Grid size={{ xs: 12 }}>
        {boardDistribution.length ? (
          <PieChartCard
            title="Board Distribution"
            subtitle="CBSE, ICSE, State Board, IB / IGCSE"
            data={boardDistribution}
            colors={pieColors}
            valueFormatter={(value) => `${value}`}
          />
        ) : (
          <EmptyState compact title="No students match the current filters" />
        )}
      </Grid>
    </Grid>
  );
}

export default BoardDistributionSection;
