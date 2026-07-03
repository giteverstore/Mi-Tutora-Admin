import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import WcOutlinedIcon from '@mui/icons-material/WcOutlined';
import StarRateOutlinedIcon from '@mui/icons-material/StarRateOutlined';
import Groups2OutlinedIcon from '@mui/icons-material/Groups2Outlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import InfoRow from '../../common/InfoRow';
import DashboardStatCard from '../../dashboard/DashboardStatCard';
import dayjs from '../../../utils/dayjs';

function TutorProfileTab({ tutor }) {
  const location = [tutor.area, tutor.city].filter(Boolean).join(', ') || '—';
  const totalRatingsLabel = tutor.totalRatings
    ? `${tutor.rating.toFixed(1)} (${tutor.totalRatings} ratings)`
    : 'No ratings yet';

  const stats = [
    { id: 'rating', label: 'Avg Rating', value: tutor.rating ? tutor.rating.toFixed(1) : '—', icon: StarRateOutlinedIcon, color: 'success' },
    { id: 'totalRatings', label: 'Total Ratings', value: String(tutor.totalRatings ?? 0), icon: Groups2OutlinedIcon, color: 'primary' },
    { id: 'profile', label: 'Profile Complete', value: `${tutor.profileCompletion}%`, icon: AssessmentOutlinedIcon, color: tutor.profileCompletion >= 80 ? 'success' : 'warning' },
  ];

  return (
    <Stack spacing={3}>
      {tutor.bio && (
        <Box>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
            About
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {tutor.bio}
          </Typography>
        </Box>
      )}

      <Stack spacing={2}>
        <InfoRow icon={EmailOutlinedIcon} label="Email" value={tutor.email || '—'} />
        <InfoRow icon={PhoneOutlinedIcon} label="Phone" value={tutor.phone || '—'} />
        <InfoRow icon={PlaceOutlinedIcon} label="Location" value={location} />
        {tutor.gender && (
          <InfoRow icon={WcOutlinedIcon} label="Gender" value={tutor.gender} />
        )}
        <InfoRow
          icon={CalendarTodayOutlinedIcon}
          label="Joined"
          value={tutor.joinedDate ? dayjs(tutor.joinedDate).format('MMMM D, YYYY') : 'Not set'}
        />
      </Stack>

      <Grid container spacing={2}>
        {stats.map((stat) => (
          <Grid key={stat.id} size={{ xs: 12, sm: 4 }}>
            <DashboardStatCard icon={stat.icon} label={stat.label} value={stat.value} color={stat.color} />
          </Grid>
        ))}
      </Grid>

      {tutor.subjects.length > 0 && (
        <Box>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
            Subjects
          </Typography>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            {tutor.subjects.map((subject) => (
              <Chip key={subject} label={subject} size="small" variant="outlined" />
            ))}
          </Stack>
        </Box>
      )}
    </Stack>
  );
}

export default TutorProfileTab;
