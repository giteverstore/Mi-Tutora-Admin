import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import { alpha } from '@mui/material/styles';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import Groups2OutlinedIcon from '@mui/icons-material/Groups2Outlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import ThumbUpAltOutlinedIcon from '@mui/icons-material/ThumbUpAltOutlined';
import SectionCard from './SectionCard';

// Default daily targets — future: read from global_config/app.operationalTargets
const DEFAULT_TARGETS = {
  newTutors: 5,
  verifiedTutors: 3,
  newStudents: 10,
  newRequests: 8,
  resolvedReports: 3,
};

const GOAL_DEFS = [
  {
    id: 'newTutors',
    label: 'New Tutors Today',
    icon: PersonAddAltOutlinedIcon,
    color: 'primary',
    getValue: (data) => data?.today?.newTutors ?? 0,
    target: DEFAULT_TARGETS.newTutors,
  },
  {
    id: 'verifiedTutors',
    label: 'Tutors Verified Today',
    icon: VerifiedOutlinedIcon,
    color: 'success',
    getValue: (data) => data?.today?.verifiedTutors ?? 0,
    target: DEFAULT_TARGETS.verifiedTutors,
  },
  {
    id: 'newStudents',
    label: 'New Students Today',
    icon: Groups2OutlinedIcon,
    color: 'secondary',
    getValue: (data) => data?.today?.newStudents ?? 0,
    target: DEFAULT_TARGETS.newStudents,
  },
  {
    id: 'newRequests',
    label: 'New Requests Today',
    icon: AssignmentOutlinedIcon,
    color: 'info',
    getValue: (data) => data?.today?.newRequests ?? 0,
    target: DEFAULT_TARGETS.newRequests,
  },
  {
    id: 'resolvedReports',
    label: 'Reports Resolved Today',
    icon: ThumbUpAltOutlinedIcon,
    color: 'warning',
    getValue: (data) => data?.today?.resolvedReports ?? 0,
    target: DEFAULT_TARGETS.resolvedReports,
  },
];

function GoalCard({ def, data, loading }) {
  const current = def.getValue(data);
  const target = def.target;
  const pct = target > 0 ? Math.min(Math.round((current / target) * 100), 100) : 0;
  const done = current >= target;
  const Icon = def.icon;

  return (
    <Box
      sx={(theme) => ({
        p: 2,
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`,
        bgcolor: done ? alpha(theme.palette.success.main, 0.04) : 'background.paper',
        height: '100%',
      })}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', mb: 1.5 }}>
        <Box
          sx={(theme) => ({
            width: 36,
            height: 36,
            borderRadius: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: alpha(theme.palette[def.color].main, 0.12),
          })}
        >
          <Icon sx={(theme) => ({ fontSize: 18, color: theme.palette[def.color].main })} />
        </Box>
        <Typography variant="body2" fontWeight={600} sx={{ flex: 1 }}>
          {def.label}
        </Typography>
        {done && !loading && (
          <CheckCircleOutlinedIcon sx={{ fontSize: 18, color: 'success.main' }} />
        )}
      </Stack>

      {loading ? (
        <>
          <Skeleton width="60%" height={28} />
          <Skeleton width="100%" height={6} sx={{ mt: 1, borderRadius: 3 }} />
        </>
      ) : (
        <>
          <Stack direction="row" sx={{ alignItems: 'baseline', justifyContent: 'space-between', mb: 0.75 }}>
            <Typography variant="h5" fontWeight={700}>
              {current}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {pct}% of {target}
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={pct}
            color={done ? 'success' : def.color}
            sx={{ height: 6, borderRadius: 3 }}
          />
        </>
      )}
    </Box>
  );
}

function OperationalGoals({ data, loading }) {
  return (
    <SectionCard
      title="Daily Operational Goals"
      subtitle="Progress towards today's targets"
    >
      <Grid container spacing={2}>
        {GOAL_DEFS.map((def) => (
          <Grid key={def.id} size={{ xs: 12, sm: 6, md: 4, lg: 12 / GOAL_DEFS.length }}>
            <GoalCard def={def} data={data} loading={loading && !data} />
          </Grid>
        ))}
      </Grid>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
        Targets are platform defaults. Future: configurable per-day via Platform Config.
      </Typography>
    </SectionCard>
  );
}

export default OperationalGoals;
