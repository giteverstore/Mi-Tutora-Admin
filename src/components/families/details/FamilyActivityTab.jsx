import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import DoNotDisturbOnOutlinedIcon from '@mui/icons-material/DoNotDisturbOnOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import { FamilyRepository } from '../../../repositories/familyRepository';
import Timeline from '../../common/Timeline';

const ACTION_CONFIG = {
  suspend:    { title: 'Account Suspended',    color: 'warning', icon: BlockOutlinedIcon },
  reactivate: { title: 'Account Reactivated',  color: 'success', icon: CheckCircleOutlinedIcon },
  terminate:  { title: 'Account Terminated',   color: 'error',   icon: DoNotDisturbOnOutlinedIcon },
};

function buildEvents(history) {
  return history.map((entry) => {
    const config = ACTION_CONFIG[entry.action] ?? { title: entry.action, color: 'primary', icon: HistoryOutlinedIcon };
    return {
      id: entry.id,
      title: config.title,
      description: entry.reason ? `Reason: ${entry.reason}` : undefined,
      date: entry.timestamp?.seconds
        ? new Date(entry.timestamp.seconds * 1000).toISOString()
        : undefined,
      icon: config.icon,
      color: config.color,
    };
  });
}

function FamilyActivityTab({ parentId }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    FamilyRepository.getAccountHistory(parentId)
      .then((data) => { if (!cancelled) { setHistory(data); setLoading(false); } })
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
    return <Alert severity="error">Failed to load activity: {error.message ?? String(error)}</Alert>;
  }

  const events = buildEvents(history);

  return (
    <Timeline
      events={events}
      emptyMessage="No administrative activity recorded for this family."
    />
  );
}

export default FamilyActivityTab;
