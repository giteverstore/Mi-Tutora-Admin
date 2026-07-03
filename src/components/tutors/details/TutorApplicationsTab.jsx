import { useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import { ApplicationsRepository } from '../../../repositories/applicationsRepository';
import dayjs from '../../../utils/dayjs';

const STATUS_COLOR = {
  tuition_started: 'success',
  demo_completed: 'success',
  demo_booked: 'primary',
  demo_scheduled: 'primary',
  contact_unlocked: 'primary',
  payment_completed: 'primary',
  payment_pending: 'warning',
  demo_pending_payment: 'warning',
  negotiating: 'warning',
  applied: 'default',
  rejected: 'error',
  withdrawn: 'error',
  expired: 'error',
};

function ApplicationStatusChip({ status, label }) {
  const color = STATUS_COLOR[status] ?? 'default';
  return <Chip label={label || status} size="small" color={color} variant="outlined" />;
}

function TutorApplicationsTab({ tutorId }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    ApplicationsRepository.getByTutorId(tutorId)
      .then((data) => { if (!cancelled) { setApplications(data); setLoading(false); } })
      .catch((err) => { if (!cancelled) { setError(err); setLoading(false); } });
    return () => { cancelled = true; };
  }, [tutorId]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">Failed to load applications: {error.message ?? String(error)}</Alert>;
  }

  if (applications.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No applications found for this tutor.
      </Typography>
    );
  }

  return (
    <Stack spacing={0} divider={<Divider />}>
      {applications.map((app) => (
        <Box key={app.id} sx={{ py: 1.5 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5, flexWrap: 'wrap', rowGap: 0.5 }}>
            <Typography variant="body2" fontWeight={600} sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
              {app.trackingId}
            </Typography>
            <ApplicationStatusChip status={app.status} label={app.statusLabel} />
          </Stack>
          {app.studentName && (
            <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', mb: 0.5 }}>
              <SchoolOutlinedIcon sx={{ color: 'text.secondary', fontSize: 12 }} />
              <Typography variant="caption" color="text.secondary">
                {app.studentName}
              </Typography>
            </Stack>
          )}
          {app.category && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              {app.category}
              {app.mode ? ` · ${app.mode}` : ''}
              {app.currentOffer > 0 ? ` · ₹${app.currentOffer.toLocaleString()}` : ''}
            </Typography>
          )}
          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
            <CalendarTodayOutlinedIcon sx={{ color: 'text.secondary', fontSize: 12 }} />
            <Typography variant="caption" color="text.secondary">
              {app.createdAt ? dayjs(app.createdAt).format('MMM D, YYYY') : '—'}
            </Typography>
          </Stack>
        </Box>
      ))}
      <Typography variant="caption" color="text.secondary" sx={{ pt: 1, display: 'block' }}>
        Showing latest {applications.length} applications.
      </Typography>
    </Stack>
  );
}

export default TutorApplicationsTab;
