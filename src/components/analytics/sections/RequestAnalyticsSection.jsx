import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined';
import PendingActionsOutlinedIcon from '@mui/icons-material/PendingActionsOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import DashboardStatCard from '../../dashboard/DashboardStatCard';
import SectionCard from '../../dashboard/SectionCard';

function RequestAnalyticsSection({ requestAnalytics }) {
  const cards = [
    { id: 'open', label: 'Open Requests', value: requestAnalytics.open, icon: HourglassEmptyOutlinedIcon, color: 'warning' },
    { id: 'inProgress', label: 'Assigned (Demo Pending Payment)', value: requestAnalytics.inProgress, icon: PendingActionsOutlinedIcon, color: 'info' },
    { id: 'completed', label: 'Completed Requests', value: requestAnalytics.completed, icon: CheckCircleOutlinedIcon, color: 'success' },
  ];

  return (
    <SectionCard title="Request Analytics" sx={{ mb: 3 }}>
      <Grid container spacing={3}>
        {cards.map((card) => (
          <Grid key={card.id} size={{ xs: 12, sm: 4 }}>
            <DashboardStatCard icon={card.icon} label={card.label} value={String(card.value)} color={card.color} />
          </Grid>
        ))}
      </Grid>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
        Cancelled requests aren't shown — the current schema has no distinct "cancelled" status for tuition requests.
      </Typography>
    </SectionCard>
  );
}

export default RequestAnalyticsSection;
