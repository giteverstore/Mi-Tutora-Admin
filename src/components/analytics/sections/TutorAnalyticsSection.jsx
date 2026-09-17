import Grid from '@mui/material/Grid';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import PendingActionsOutlinedIcon from '@mui/icons-material/PendingActionsOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import StarOutlinedIcon from '@mui/icons-material/StarOutlined';
import WorkHistoryOutlinedIcon from '@mui/icons-material/WorkHistoryOutlined';
import DashboardStatCard from '../../dashboard/DashboardStatCard';
import SectionCard from '../../dashboard/SectionCard';

function TutorAnalyticsSection({ tutorAnalytics }) {
  const cards = [
    { id: 'verified', label: 'Verified Tutors', value: tutorAnalytics.verified, icon: VerifiedOutlinedIcon, color: 'success' },
    { id: 'pending', label: 'Pending Verification', value: tutorAnalytics.pending, icon: PendingActionsOutlinedIcon, color: 'warning' },
    { id: 'rejected', label: 'Rejected Verification', value: tutorAnalytics.rejected, icon: CancelOutlinedIcon, color: 'error' },
    { id: 'averageRating', label: 'Average Rating', value: tutorAnalytics.averageRating.toFixed(1), icon: StarOutlinedIcon, color: 'secondary' },
    { id: 'averageExperience', label: 'Average Experience (yrs)', value: tutorAnalytics.averageExperience.toFixed(1), icon: WorkHistoryOutlinedIcon, color: 'primary' },
  ];

  return (
    <SectionCard title="Tutor Analytics" sx={{ mb: 3 }}>
      <Grid container spacing={3}>
        {cards.map((card) => (
          <Grid key={card.id} size={{ xs: 12, sm: 6, md: 'auto' }} sx={{ flexGrow: 1 }}>
            <DashboardStatCard icon={card.icon} label={card.label} value={String(card.value)} color={card.color} />
          </Grid>
        ))}
      </Grid>
    </SectionCard>
  );
}

export default TutorAnalyticsSection;
