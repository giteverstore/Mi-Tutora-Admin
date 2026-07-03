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
import { APPLICATION_STATUS_KEY, APPLICATION_STATUS_LABEL } from '../familyStatusMaps';
import dayjs from '../../../utils/dayjs';

function FamilyApplicationsTab({ parentId }) {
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
    return <EmptyState title="No applications" description="No tutor applications found for this family." />;
  }

  return (
    <Stack spacing={0} divider={<Divider />}>
      {applications.map((app) => (
        <Box key={app.id} sx={{ py: 1.5 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" fontWeight={600} noWrap>
                {app.trackingId ?? app.id}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {app.tutorName || '—'} for {app.studentName || '—'}
              </Typography>
              {app.currentOffer > 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  ₹{app.currentOffer}/mo
                  {app.finalPrice > 0 ? ` → Final: ₹${app.finalPrice}/mo` : ''}
                </Typography>
              )}
              {app.createdAt > 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  {dayjs(app.createdAt).format('MMM D, YYYY')}
                </Typography>
              )}
            </Box>
            <Stack spacing={0.5} sx={{ alignItems: 'flex-end', flexShrink: 0 }}>
              <StatusChip
                status={APPLICATION_STATUS_KEY[app.status] ?? 'pending'}
                label={APPLICATION_STATUS_LABEL[app.status] ?? app.status}
              />
              {app.tutorId && (
                <EntityLink entity="tutor" id={app.tutorId} label="View Tutor" />
              )}
            </Stack>
          </Stack>
        </Box>
      ))}
    </Stack>
  );
}

export default FamilyApplicationsTab;
