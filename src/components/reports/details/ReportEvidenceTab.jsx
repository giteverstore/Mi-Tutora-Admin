import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import AttachFileOutlinedIcon from '@mui/icons-material/AttachFileOutlined';
import EmptyState from '../../management/EmptyState';
import dayjs from '../../../utils/dayjs';

function EvidenceRow({ file, onGetUrl }) {
  const [loading, setLoading] = useState(false);

  const openUrl = async () => {
    if (!file.storagePath || loading) return;
    setLoading(true);
    try {
      const url = await onGetUrl(file.storagePath);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      console.error('[ReportEvidenceTab] getDownloadURL failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', py: 1.5 }}>
        <AttachFileOutlinedIcon sx={{ color: 'text.secondary' }} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="body2" fontWeight={600}>
            {file.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {file.type} · Uploaded {dayjs(file.uploadedAt).format('MMM D, YYYY')}
          </Typography>
        </Box>
      </Stack>
      <Stack direction="row" spacing={1} sx={{ pb: 1.5 }}>
        <Button size="small" variant="outlined" disabled={loading || !file.storagePath} onClick={openUrl}>
          {loading ? 'Loading…' : 'Preview'}
        </Button>
        <Button size="small" variant="text" disabled={loading || !file.storagePath} onClick={openUrl}>
          Download
        </Button>
      </Stack>
    </Box>
  );
}

function ReportEvidenceTab({ item, onGetUrl }) {
  if (!item.evidence || item.evidence.length === 0) {
    return (
      <EmptyState
        title="No evidence files"
        description="Evidence files will appear here once the Android app supports attaching files to reports."
      />
    );
  }

  return (
    <Stack spacing={0}>
      {item.evidence.map((file, index) => (
        <Box key={file.id}>
          <EvidenceRow file={file} onGetUrl={onGetUrl} />
          {index < item.evidence.length - 1 && <Divider />}
        </Box>
      ))}
    </Stack>
  );
}

export default ReportEvidenceTab;
