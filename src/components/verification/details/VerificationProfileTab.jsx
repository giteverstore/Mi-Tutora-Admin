import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import HistoryEduOutlinedIcon from '@mui/icons-material/HistoryEduOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import InfoRow from '../../common/InfoRow';
import dayjs from '../../../utils/dayjs';

function VerificationProfileTab({ item }) {
  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
          About
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {item.bio}
        </Typography>
      </Box>
      <Stack spacing={2}>
        <InfoRow icon={EmailOutlinedIcon} label="Email" value={item.email} />
        <InfoRow icon={PhoneOutlinedIcon} label="Phone" value={item.phone} />
        <InfoRow icon={CategoryOutlinedIcon} label="Teaching Category" value={item.category} />
        <InfoRow icon={WorkspacePremiumOutlinedIcon} label="Qualification" value={item.qualification} />
        <InfoRow icon={HistoryEduOutlinedIcon} label="Experience" value={`${item.experienceYears} years`} />
        <InfoRow icon={CalendarTodayOutlinedIcon} label="Submitted" value={dayjs(item.submittedDate).format('MMMM D, YYYY · h:mm A')} />
      </Stack>
      <Box>
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
          Subjects
        </Typography>
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
          {item.subjects.map((subject) => (
            <Chip key={subject} label={subject} size="small" variant="outlined" />
          ))}
        </Stack>
      </Box>
    </Stack>
  );
}

export default VerificationProfileTab;
