import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import StatusChip from '../../management/StatusChip';
import { DOC_STATUS_KEY } from '../verificationStatusMap';
import dayjs from '../../../utils/dayjs';

function DocumentRow({ doc, onGetUrl }) {
  const [loading, setLoading] = useState(false);

  const openUrl = async () => {
    if (!doc.storagePath || loading) return;
    setLoading(true);
    try {
      const url = await onGetUrl(doc.storagePath);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      console.error('[VerificationDocumentsTab] getDownloadURL failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const hasFile = !!doc.storagePath;

  return (
    <Box>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', py: 1.5 }}>
        <InsertDriveFileOutlinedIcon sx={{ color: 'text.secondary' }} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="body2" fontWeight={600}>
            {doc.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {doc.type}
            {doc.uploadedAt ? ` · Uploaded ${dayjs(doc.uploadedAt).format('MMM D, YYYY')}` : ' · Not submitted'}
          </Typography>
        </Box>
        <StatusChip status={DOC_STATUS_KEY[doc.status] ?? 'notSubmitted'} />
      </Stack>
      {hasFile && (
        <Stack direction="row" spacing={1} sx={{ pb: 1.5 }}>
          <Button size="small" variant="outlined" disabled={loading} onClick={openUrl}>
            {loading ? 'Loading…' : 'Preview'}
          </Button>
          <Button size="small" variant="text" disabled={loading} onClick={openUrl}>
            Download
          </Button>
        </Stack>
      )}
    </Box>
  );
}

function VerificationDocumentsTab({ item, onGetUrl }) {
  return (
    <Stack spacing={0}>
      {item.documents.map((doc, index) => (
        <Box key={doc.id}>
          <DocumentRow doc={doc} onGetUrl={onGetUrl} />
          {index < item.documents.length - 1 && <Divider />}
        </Box>
      ))}
    </Stack>
  );
}

export default VerificationDocumentsTab;
