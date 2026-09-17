import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import PersonSearchOutlinedIcon from '@mui/icons-material/PersonSearchOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import { StudentRepository } from '../../../repositories/studentRepository';
import StatusChip from '../../management/StatusChip';
import EmptyState from '../../management/EmptyState';
import EntityLink from '../../entity/EntityLink';
import Timeline from '../../common/Timeline';
import { APPLICATION_STATUS_KEY, APPLICATION_STATUS_LABEL } from '../../families/familyStatusMaps';
import dayjs from '../../../utils/dayjs';

// Mirrors FamilyTutorsTab's current/past split for the same applications.status vocabulary.
const CURRENT_STATUSES = new Set(['tuition_started', 'demo_scheduled', 'demo_booked', 'contact_unlocked', 'payment_completed']);
const PAST_STATUSES = new Set(['demo_completed', 'rejected', 'withdrawn', 'expired']);
const DEMO_STATUSES = new Set(['demo_scheduled', 'demo_booked', 'demo_completed']);

function TutorEntry({ app }) {
  return (
    <Box sx={{ py: 1.5 }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" fontWeight={600}>
            {app.tutorName || '—'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {app.finalPrice > 0 ? `₹${app.finalPrice}/mo` : app.currentOffer > 0 ? `₹${app.currentOffer}/mo (offer)` : 'No offer yet'}
          </Typography>
          {app.createdAt > 0 && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              Applied: {dayjs(app.createdAt).format('MMM D, YYYY')}
            </Typography>
          )}
        </Box>
        <Stack spacing={0.5} sx={{ alignItems: 'flex-end', flexShrink: 0 }}>
          <StatusChip
            status={APPLICATION_STATUS_KEY[app.status] ?? 'pending'}
            label={APPLICATION_STATUS_LABEL[app.status] ?? app.status}
          />
          {app.tutorId && <EntityLink entity="tutor" id={app.tutorId} label="View Tutor" />}
        </Stack>
      </Stack>
    </Box>
  );
}

function buildRelationshipEvents(applications) {
  return applications
    .map((app) => ({
      id: app.id,
      title: `Applied — ${app.tutorName || 'Tutor'}`,
      description: APPLICATION_STATUS_LABEL[app.status] ?? app.status,
      date: app.createdAt > 0 ? new Date(app.createdAt).toISOString() : undefined,
      icon: DEMO_STATUSES.has(app.status) ? EventAvailableOutlinedIcon : PersonSearchOutlinedIcon,
      color: CURRENT_STATUSES.has(app.status) ? 'success' : PAST_STATUSES.has(app.status) ? 'default' : 'primary',
    }))
    .sort((a, b) => new Date(b.date ?? 0) - new Date(a.date ?? 0));
}

function StudentTutorTab({ studentId }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    StudentRepository.getApplications(studentId)
      .then((data) => { if (!cancelled) { setApplications(data); setLoading(false); } })
      .catch((err) => { if (!cancelled) { setError(err); setLoading(false); } });
    return () => { cancelled = true; };
  }, [studentId]);

  const { current, past, demos } = useMemo(() => ({
    current: applications.filter((a) => CURRENT_STATUSES.has(a.status)),
    past: applications.filter((a) => PAST_STATUSES.has(a.status)),
    demos: applications.filter((a) => DEMO_STATUSES.has(a.status)),
  }), [applications]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">Failed to load tutor history: {error.message ?? String(error)}</Alert>;
  }

  if (applications.length === 0) {
    return <EmptyState title="No tutor engagements" description="This student has no tutor applications on record." />;
  }

  return (
    <Stack spacing={3}>
      {current.length > 0 && (
        <Box>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
            Current Tutor{current.length > 1 ? 's' : ''} ({current.length})
          </Typography>
          <Stack spacing={0} divider={<Divider />}>
            {current.map((app) => <TutorEntry key={app.id} app={app} />)}
          </Stack>
        </Box>
      )}

      {past.length > 0 && (
        <Box>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
            Past Tutors ({past.length})
          </Typography>
          <Stack spacing={0} divider={<Divider />}>
            {past.map((app) => <TutorEntry key={app.id} app={app} />)}
          </Stack>
        </Box>
      )}

      {demos.length > 0 && (
        <Box>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
            Demo History ({demos.length})
          </Typography>
          <Stack spacing={0} divider={<Divider />}>
            {demos.map((app) => (
              <Stack key={app.id} direction="row" spacing={1} sx={{ alignItems: 'center', py: 1 }}>
                <EventAvailableOutlinedIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="body2" sx={{ flex: 1 }}>
                  {app.tutorName || '—'}
                  {app.scheduledDemoDate ? ` · ${app.scheduledDemoDate} ${app.scheduledDemoTime ?? ''}`.trim() : ''}
                </Typography>
                {app.status === 'demo_completed' && <CheckCircleOutlinedIcon sx={{ fontSize: 16, color: 'success.main' }} />}
              </Stack>
            ))}
          </Stack>
        </Box>
      )}

      <Box>
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
          Relationship Timeline
        </Typography>
        <Timeline events={buildRelationshipEvents(applications)} emptyMessage="No tutor relationship activity recorded." />
      </Box>
    </Stack>
  );
}

export default StudentTutorTab;
