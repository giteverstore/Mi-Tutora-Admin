import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined';
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import InfoRow from '../../common/InfoRow';
import dayjs from '../../../utils/dayjs';

function ReportComplaintTab({ item }) {
  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
          Complaint Description
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {item.description || 'No description provided.'}
        </Typography>
      </Box>
      <Stack spacing={2}>
        <InfoRow icon={PersonOutlinedIcon} label="Filed By (Tutor UID)" value={item.reporterId || item.tutorId || '—'} />
        <InfoRow icon={PeopleOutlinedIcon} label="Reported Party (Parent UID)" value={item.targetId || item.parentId || '—'} />
        {item.studentId && (
          <InfoRow icon={SchoolOutlinedIcon} label="Student UID" value={item.studentId} />
        )}
        {item.applicationId && (
          <InfoRow icon={LinkOutlinedIcon} label="Application ID" value={item.applicationId} />
        )}
        {item.tuitionRequestId && (
          <InfoRow icon={LinkOutlinedIcon} label="Tuition Request ID" value={item.tuitionRequestId} />
        )}
        <InfoRow
          icon={CalendarTodayOutlinedIcon}
          label="Submitted"
          value={dayjs(item.submittedDate).format('MMMM D, YYYY · h:mm A')}
        />
      </Stack>
    </Stack>
  );
}

export default ReportComplaintTab;
