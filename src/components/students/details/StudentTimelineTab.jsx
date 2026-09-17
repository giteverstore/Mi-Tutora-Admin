import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import PersonSearchOutlinedIcon from '@mui/icons-material/PersonSearchOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import { StudentRepository } from '../../../repositories/studentRepository';
import { ReportsRepository } from '../../../repositories/reportsRepository';
import Timeline from '../../common/Timeline';

const DEMO_STATUSES = new Set(['demo_scheduled', 'demo_booked', 'demo_completed']);

const ADMIN_ACTION_CONFIG = {
  deactivate: { title: 'Student Deactivated', color: 'warning', icon: BlockOutlinedIcon },
  reactivate: { title: 'Student Reactivated', color: 'success', icon: CheckCircleOutlinedIcon },
};

function buildEvents({ student, requests, applications, reports, history }) {
  const events = [];

  if (student?.joinedDate) {
    events.push({
      id: 'student-created',
      title: 'Student Created',
      description: `Profile registered${student.parentName ? ` by ${student.parentName}` : ''}`,
      date: student.joinedDate,
      icon: PersonAddAltOutlinedIcon,
      color: 'primary',
    });
  }

  requests.forEach((r) => {
    if (r.createdAt) {
      events.push({
        id: `${r.id}-posted`,
        title: 'Request Posted',
        description: r.trackingId ?? r.id,
        date: new Date(r.createdAt).toISOString(),
        icon: AssignmentOutlinedIcon,
        color: 'info',
      });
    }
    if (r.acceptedTutorId) {
      events.push({
        id: `${r.id}-assigned`,
        title: 'Tutor Assigned',
        description: r.trackingId ?? r.id,
        date: r.createdAt ? new Date(r.createdAt).toISOString() : undefined,
        icon: HowToRegOutlinedIcon,
        color: 'success',
      });
    }
  });

  applications.forEach((a) => {
    if (a.createdAt) {
      events.push({
        id: `${a.id}-applied`,
        title: 'Tutor Applied',
        description: a.tutorName || 'Tutor',
        date: new Date(a.createdAt).toISOString(),
        icon: PersonSearchOutlinedIcon,
        color: 'primary',
      });
    }
    if (DEMO_STATUSES.has(a.status)) {
      events.push({
        id: `${a.id}-demo`,
        title: 'Demo Scheduled',
        description: a.tutorName ? `With ${a.tutorName}` : undefined,
        date: a.createdAt ? new Date(a.createdAt).toISOString() : undefined,
        icon: EventAvailableOutlinedIcon,
        color: 'warning',
      });
    }
  });

  reports.forEach((r) => {
    events.push({
      id: r.id,
      title: `Report — ${r.category}`,
      description: r.trackingId,
      date: r.submittedDate,
      icon: ReportProblemOutlinedIcon,
      color: 'error',
    });
  });

  history.forEach((entry) => {
    const config = ADMIN_ACTION_CONFIG[entry.action] ?? { title: entry.action, color: 'default', icon: EditOutlinedIcon };
    events.push({
      id: entry.id,
      title: config.title,
      description: entry.reason ? `Reason: ${entry.reason}` : undefined,
      date: entry.timestamp?.seconds ? new Date(entry.timestamp.seconds * 1000).toISOString() : undefined,
      icon: config.icon,
      color: config.color,
    });
  });

  return events.sort((a, b) => new Date(b.date ?? 0) - new Date(a.date ?? 0));
}

/**
 * Independently fetches its own data (account history + requests +
 * applications + reports) rather than depending on other tabs' state —
 * mirrors FamilyActivityTab's self-contained fetch, since tabs unmount and
 * lose state when the admin switches away.
 */
function StudentTimelineTab({ studentId, student }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([
      StudentRepository.getTuitionRequests(studentId),
      StudentRepository.getApplications(studentId),
      ReportsRepository.getByStudentId(studentId),
      StudentRepository.getAccountHistory(studentId),
    ])
      .then(([requests, applications, reports, history]) => {
        if (cancelled) return;
        setData({ requests, applications, reports, history });
        setLoading(false);
      })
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
    return <Alert severity="error">Failed to load timeline: {error.message ?? String(error)}</Alert>;
  }

  const events = buildEvents({ student, ...data });

  return (
    <Timeline
      events={events}
      emptyMessage="No activity recorded for this student."
      emptyIcon={HistoryOutlinedIcon}
    />
  );
}

export default StudentTimelineTab;
