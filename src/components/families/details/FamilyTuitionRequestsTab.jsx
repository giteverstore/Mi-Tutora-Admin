import { useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { FamilyRepository } from '../../../repositories/familyRepository';
import StatusChip from '../../management/StatusChip';
import EmptyState from '../../management/EmptyState';
import EntityLink from '../../entity/EntityLink';
import { REQUEST_STATUS_KEY, REQUEST_STATUS_LABEL } from '../familyStatusMaps';
import dayjs from '../../../utils/dayjs';

function FamilyTuitionRequestsTab({ parentId }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    FamilyRepository.getTuitionRequests(parentId)
      .then((data) => { if (!cancelled) { setRequests(data); setLoading(false); } })
      .catch((err) => { if (!cancelled) { setError(err); setLoading(false); } });
    return () => { cancelled = true; };
  }, [parentId]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">Failed to load requests: {error.message ?? String(error)}</Alert>;
  }

  if (requests.length === 0) {
    return <EmptyState title="No tuition requests" description="This family hasn't raised any tuition requests yet." />;
  }

  return (
    <Stack spacing={0} divider={<Divider />}>
      {requests.map((req) => {
        const subjects = [
          ...(req.subjects ?? []),
          ...(req.technologies ?? []),
          ...(req.languages ?? []),
        ].join(', ');

        return (
          <Box key={req.id} sx={{ py: 1.5 }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" fontWeight={600} noWrap>
                  {req.trackingId ?? req.id} · {req.studentName || req.category}
                </Typography>
                {subjects && (
                  <Typography variant="caption" color="text.secondary">
                    {subjects}
                  </Typography>
                )}
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  {req.city}{req.mode ? ` · ${req.mode}` : ''}
                  {req.budget > 0 ? ` · ₹${req.budget}/mo` : ''}
                  {req.createdAt > 0 ? ` · ${dayjs(req.createdAt).format('MMM D, YYYY')}` : ''}
                </Typography>
              </Box>
              <Stack spacing={0.5} sx={{ alignItems: 'flex-end', flexShrink: 0 }}>
                <StatusChip
                  status={REQUEST_STATUS_KEY[req.status] ?? 'pending'}
                  label={REQUEST_STATUS_LABEL[req.status] ?? req.status}
                />
                {req.acceptedTutorId && (
                  <EntityLink entity="tutor" id={req.acceptedTutorId} label="View Tutor" />
                )}
              </Stack>
            </Stack>
          </Box>
        );
      })}
    </Stack>
  );
}

export default FamilyTuitionRequestsTab;
