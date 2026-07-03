import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { FamilyRepository } from '../../../repositories/familyRepository';
import StatusChip from '../../management/StatusChip';
import EmptyState from '../../management/EmptyState';
import EntityLink from '../../entity/EntityLink';
import { APPLICATION_STATUS_KEY, APPLICATION_STATUS_LABEL } from '../familyStatusMaps';
import dayjs from '../../../utils/dayjs';

const CURRENT_STATUSES = new Set(['tuition_started', 'demo_scheduled', 'demo_booked', 'contact_unlocked', 'payment_completed']);
const PAST_STATUSES    = new Set(['demo_completed', 'rejected', 'withdrawn', 'expired']);

function TutorEntry({ app }) {
  return (
    <Box sx={{ py: 1.5 }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" fontWeight={600}>
            {app.tutorName || '—'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Student: {app.studentName || '—'}
            {app.finalPrice > 0 ? ` · ₹${app.finalPrice}/mo` : app.currentOffer > 0 ? ` · ₹${app.currentOffer}/mo` : ''}
          </Typography>
          {app.startDate && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              Started: {app.startDate}
            </Typography>
          )}
          {app.scheduledDemoDate && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              Demo: {app.scheduledDemoDate} {app.scheduledDemoTime}
            </Typography>
          )}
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
          {app.tutorId && <EntityLink entity="tutor" id={app.tutorId} label="Open Tutor" />}
        </Stack>
      </Stack>
    </Box>
  );
}

function FamilyTutorsTab({ parentId }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    FamilyRepository.getApplications(parentId)
      .then((data) => { if (!cancelled) { setApplications(data); setLoading(false); } })
      .catch((err) => { if (!cancelled) { setError(err); setLoading(false); } });
    return () => { cancelled = true; };
  }, [parentId]);

  const { current, past } = useMemo(() => ({
    current: applications.filter((a) => CURRENT_STATUSES.has(a.status)),
    past:    applications.filter((a) => PAST_STATUSES.has(a.status)),
  }), [applications]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">Failed to load tutors: {error.message ?? String(error)}</Alert>;
  }

  if (applications.length === 0) {
    return <EmptyState title="No tutors" description="This family has no tutor engagements on record." />;
  }

  return (
    <Stack spacing={3}>
      {current.length > 0 && (
        <Box>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
            Current Tutors ({current.length})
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

      {current.length === 0 && past.length === 0 && applications.length > 0 && (
        <Box>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
            All Applications ({applications.length})
          </Typography>
          <Stack spacing={0} divider={<Divider />}>
            {applications.map((app) => <TutorEntry key={app.id} app={app} />)}
          </Stack>
        </Box>
      )}
    </Stack>
  );
}

export default FamilyTutorsTab;
