import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import NoteOutlinedIcon from '@mui/icons-material/NoteOutlined';
import StatusChip from '../../management/StatusChip';
import InfoRow from '../../common/InfoRow';
import { VERIFICATION_STATUS_KEY, DOC_STATUS_KEY } from '../tutorStatusMap';
import dayjs from '../../../utils/dayjs';

function TutorVerificationTab({ tutor }) {
  const uploaded = tutor.documents.filter((d) => d.status !== 'not_submitted');

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Typography variant="subtitle2" fontWeight={700}>
          Verification Status
        </Typography>
        <StatusChip status={VERIFICATION_STATUS_KEY[tutor.verificationStatus] ?? 'notSubmitted'} />
      </Stack>

      {tutor.verifiedAt && (
        <InfoRow
          icon={CalendarTodayOutlinedIcon}
          label="Verified At"
          value={dayjs(tutor.verifiedAt).format('MMMM D, YYYY · h:mm A')}
        />
      )}
      {tutor.panRejectionReason && tutor.verificationStatus === 'rejected' && (
        <InfoRow icon={NoteOutlinedIcon} label="Rejection Reason" value={tutor.panRejectionReason.replace('[RE_UPLOAD] ', '')} />
      )}
      {tutor.adminNotes && (
        <InfoRow icon={NoteOutlinedIcon} label="Admin Notes" value={tutor.adminNotes} />
      )}

      {uploaded.length > 0 ? (
        <Box>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
            Submitted Documents
          </Typography>
          <Stack spacing={0} divider={<Divider />}>
            {uploaded.map((doc) => (
              <Stack key={doc.id} direction="row" spacing={1.5} sx={{ alignItems: 'center', py: 1.5 }}>
                <InsertDriveFileOutlinedIcon sx={{ color: 'text.secondary' }} fontSize="small" />
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={600}>
                    {doc.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {doc.type}
                    {doc.uploadedAt ? ` · ${dayjs(doc.uploadedAt).format('MMM D, YYYY')}` : ''}
                  </Typography>
                </Box>
                <StatusChip status={DOC_STATUS_KEY[doc.status] ?? 'pending'} />
              </Stack>
            ))}
          </Stack>
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary">
          No documents submitted yet.
        </Typography>
      )}
    </Stack>
  );
}

export default TutorVerificationTab;
