import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import StarRateOutlinedIcon from '@mui/icons-material/StarRateOutlined';
import Groups2OutlinedIcon from '@mui/icons-material/Groups2Outlined';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import DashboardStatCard from '../../dashboard/DashboardStatCard';

function TutorPerformanceTab({ tutor }) {
  const stats = [
    {
      id: 'rating',
      label: 'Average Rating',
      value: tutor.rating ? tutor.rating.toFixed(1) : '—',
      icon: StarRateOutlinedIcon,
      color: 'success',
    },
    {
      id: 'totalRatings',
      label: 'Total Ratings',
      value: String(tutor.totalRatings ?? 0),
      icon: Groups2OutlinedIcon,
      color: 'primary',
    },
    {
      id: 'profileCompletion',
      label: 'Profile Completion',
      value: `${tutor.profileCompletion}%`,
      icon: PersonAddAltOutlinedIcon,
      color: tutor.profileCompletion >= 80 ? 'success' : 'warning',
    },
    {
      id: 'tier',
      label: 'Tier',
      value: tutor.tier ?? 'FREE',
      icon: AssessmentOutlinedIcon,
      color: tutor.tier === 'PREMIUM' ? 'secondary' : tutor.tier === 'VERIFIED' ? 'success' : 'default',
    },
  ];

  return (
    <Stack spacing={3}>
      <Grid container spacing={2}>
        {stats.map((stat) => (
          <Grid key={stat.id} size={{ xs: 12, sm: 6 }}>
            <DashboardStatCard icon={stat.icon} label={stat.label} value={String(stat.value)} color={stat.color} />
          </Grid>
        ))}
      </Grid>
      <Typography variant="caption" color="text.secondary">
        Students count and application history load in the Applications tab.
      </Typography>
    </Stack>
  );
}

export default TutorPerformanceTab;
