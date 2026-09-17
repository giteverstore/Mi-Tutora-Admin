import { useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import TagOutlinedIcon from '@mui/icons-material/TagOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import { ReportsRepository } from '../../../repositories/reportsRepository';
import StatusChip from '../../management/StatusChip';
import EmptyState from '../../management/EmptyState';
import { CASE_STATUS_KEY } from '../../reports/reportStatusMap';
import dayjs from '../../../utils/dayjs';

function StudentReportsTab({ studentId }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    ReportsRepository.getByStudentId(studentId)
      .then((data) => { if (!cancelled) { setReports(data); setLoading(false); } })
      .catch((err) => { if (!cancelled) { setError(err); setLoading(false); } });
    return () => { cancelled = true; };
  }, [studentId]);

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
    return <EmptyState title="No reports" description="No reports have been filed involving this student." />;
  }

  return (
    <Stack spacing={0} divider={<Divider />}>
      {reports.map((report) => (
        <Box key={report.id} sx={{ py: 1.5 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
            <TagOutlinedIcon sx={{ color: 'text.secondary', fontSize: 14 }} />
            <Typography variant="body2" fontWeight={600}>
              {report.trackingId}
            </Typography>
            <StatusChip status={CASE_STATUS_KEY[report.status] ?? 'pending'} size="small" />
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
            {report.category}
          </Typography>
          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
            <CalendarTodayOutlinedIcon sx={{ color: 'text.secondary', fontSize: 12 }} />
            <Typography variant="caption" color="text.secondary">
              {report.submittedDate ? dayjs(report.submittedDate).format('MMM D, YYYY') : '—'}
            </Typography>
          </Stack>
        </Box>
      ))}
    </Stack>
  );
}

export default StudentReportsTab;
