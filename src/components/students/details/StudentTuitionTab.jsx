import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { StudentRepository } from '../../../repositories/studentRepository';
import StatusChip from '../../management/StatusChip';
import EmptyState from '../../management/EmptyState';
import EntityLink from '../../entity/EntityLink';
import { REQUEST_STATUS_KEY, REQUEST_STATUS_LABEL, APPLICATION_STATUS_KEY, APPLICATION_STATUS_LABEL } from '../../families/familyStatusMaps';
import dayjs from '../../../utils/dayjs';

function RequestEntry({ request }) {
  const subjects = [...(request.subjects ?? []), ...(request.technologies ?? []), ...(request.languages ?? [])].join(', ');
  return (
    <Box sx={{ py: 1.5 }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" fontWeight={600} noWrap>
            {request.trackingId ?? request.id}
          </Typography>
          {subjects && (
            <Typography variant="caption" color="text.secondary">{subjects}</Typography>
          )}
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
            {request.mode ? `${request.mode} · ` : ''}
            {request.budget > 0 ? `₹${request.budget}/mo` : ''}
            {request.createdAt > 0 ? ` · ${dayjs(request.createdAt).format('MMM D, YYYY')}` : ''}
          </Typography>
        </Box>
        <Stack spacing={0.5} sx={{ alignItems: 'flex-end', flexShrink: 0 }}>
          <StatusChip
            status={REQUEST_STATUS_KEY[request.status] ?? 'pending'}
            label={REQUEST_STATUS_LABEL[request.status] ?? request.status}
          />
          {request.acceptedTutorId && (
            <EntityLink entity="tutor" id={request.acceptedTutorId} label="View Tutor" />
          )}
        </Stack>
      </Stack>
    </Box>
  );
}

function StudentTuitionTab({ studentId }) {
  const [requests, setRequests] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([
      StudentRepository.getTuitionRequests(studentId),
      StudentRepository.getApplications(studentId),
    ])
      .then(([requestData, applicationData]) => {
        if (cancelled) return;
        setRequests(requestData);
        setApplications(applicationData);
        setLoading(false);
      })
      .catch((err) => { if (!cancelled) { setError(err); setLoading(false); } });
    return () => { cancelled = true; };
  }, [studentId]);

  const { current, past } = useMemo(() => ({
    current: requests.filter((r) => r.status !== 'closed'),
    past: requests.filter((r) => r.status === 'closed'),
  }), [requests]);

  const negotiations = useMemo(
    () => applications.filter((a) => (a.currentOffer > 0 || a.finalPrice > 0)),
    [applications],
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">Failed to load tuition data: {error.message ?? String(error)}</Alert>;
  }

  if (requests.length === 0 && applications.length === 0) {
    return <EmptyState title="No tuition activity" description="This student has no tuition requests or applications yet." />;
  }

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Typography variant="subtitle2" fontWeight={700}>Current Tuition Status</Typography>
        {current[0] ? (
          <StatusChip
            status={REQUEST_STATUS_KEY[current[0].status] ?? 'pending'}
            label={REQUEST_STATUS_LABEL[current[0].status] ?? current[0].status}
          />
        ) : (
          <Typography variant="body2" color="text.secondary">No active request</Typography>
        )}
      </Stack>

      <Box>
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
          Current Tuition Request{current.length > 1 ? 's' : ''}
        </Typography>
        {current.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No open tuition request.</Typography>
        ) : (
          <Stack spacing={0} divider={<Divider />}>
            {current.map((r) => <RequestEntry key={r.id} request={r} />)}
          </Stack>
        )}
      </Box>

      {past.length > 0 && (
        <Box>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
            Past Requests ({past.length})
          </Typography>
          <Stack spacing={0} divider={<Divider />}>
            {past.map((r) => <RequestEntry key={r.id} request={r} />)}
          </Stack>
        </Box>
      )}

      <Box>
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
          Applications ({applications.length})
        </Typography>
        {applications.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No tutor applications yet.</Typography>
        ) : (
          <Stack spacing={0} divider={<Divider />}>
            {applications.map((app) => (
              <Box key={app.id} sx={{ py: 1.5 }}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600} noWrap>{app.tutorName || '—'}</Typography>
                    {app.createdAt > 0 && (
                      <Typography variant="caption" color="text.secondary">
                        {dayjs(app.createdAt).format('MMM D, YYYY')}
                      </Typography>
                    )}
                  </Box>
                  <StatusChip
                    status={APPLICATION_STATUS_KEY[app.status] ?? 'pending'}
                    label={APPLICATION_STATUS_LABEL[app.status] ?? app.status}
                  />
                </Stack>
              </Box>
            ))}
          </Stack>
        )}
      </Box>

      <Box>
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
          Negotiation History
        </Typography>
        {negotiations.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No price negotiations recorded.</Typography>
        ) : (
          <Stack spacing={0} divider={<Divider />}>
            {negotiations.map((app) => (
              <Stack key={app.id} direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', py: 1 }}>
                <Typography variant="body2">{app.tutorName || '—'}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {app.currentOffer > 0 ? `Offer: ₹${app.currentOffer}/mo` : ''}
                  {app.finalPrice > 0 ? `${app.currentOffer > 0 ? ' → ' : ''}Final: ₹${app.finalPrice}/mo` : ''}
                </Typography>
              </Stack>
            ))}
          </Stack>
        )}
      </Box>
    </Stack>
  );
}

export default StudentTuitionTab;
