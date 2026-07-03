import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import StatusChip from '../../management/StatusChip';
import { DOC_STATUS_KEY } from '../tutorStatusMap';
import dayjs from '../../../utils/dayjs';

function TutorDocumentsTab({ tutor }) {
  const allDocs = tutor.documents ?? [];

  if (allDocs.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No documents on record.
      </Typography>
    );
  }

  return (
    <Stack spacing={0}>
      {allDocs.map((doc, index) => (
        <Box key={doc.id}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', py: 1.5 }}>
            <InsertDriveFileOutlinedIcon sx={{ color: 'text.secondary' }} />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography variant="body2" fontWeight={600}>
                {doc.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {doc.type}
                {doc.uploadedAt ? ` · Uploaded ${dayjs(doc.uploadedAt).format('MMM D, YYYY')}` : ''}
              </Typography>
            </Box>
            <StatusChip status={DOC_STATUS_KEY[doc.status] ?? 'notSubmitted'} />
          </Stack>
          {index < allDocs.length - 1 && <Divider />}
        </Box>
      ))}
    </Stack>
  );
}

export default TutorDocumentsTab;
