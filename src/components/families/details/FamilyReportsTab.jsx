import { useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import TagOutlinedIcon from '@mui/icons-material/TagOutlined';
import { FamilyRepository } from '../../../repositories/familyRepository';
import StatusChip from '../../management/StatusChip';
import EmptyState from '../../management/EmptyState';
import EntityLink from '../../entity/EntityLink';
import { CASE_STATUS_KEY } from '../../reports/reportStatusMap';
import dayjs from '../../../utils/dayjs';

function FamilyReportsTab({ parentId }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    FamilyRepository.getReports(parentId)
      .then((data) => { if (!cancelled) { setReports(data); setLoading(false); } })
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
    return <Alert severity="error">Failed to load reports: {error.message ?? String(error)}</Alert>;
  }

  if (reports.length === 0) {
    return <EmptyState title="No reports filed" description="No reports have been filed against this family." />;
  }

  return (
    <Stack spacing={0} divider={<Divider />}>
      {reports.map((report) => (
        <Box key={report.id} sx={{ py: 1.5 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <Box sx={{ minWidth: 0 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
                <TagOutlinedIcon sx={{ color: 'text.secondary', fontSize: 14 }} />
                <Typography variant="body2" fontWeight={600}>
                  {report.trackingId ?? report.id}
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary">
                {report.category}
              </Typography>
              {report.tutorId && (
                <EntityLink entity="tutor" id={report.tutorId} label="Filed by Tutor" />
              )}
              {report.createdAt > 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  {dayjs(report.createdAt).format('MMM D, YYYY')}
                </Typography>
              )}
              {report.resolution && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  Resolution: {report.resolution}
                </Typography>
              )}
            </Box>
            <StatusChip status={CASE_STATUS_KEY[report.status] ?? 'pending'} />
          </Stack>
        </Box>
      ))}
    </Stack>
  );
}

export default FamilyReportsTab;
