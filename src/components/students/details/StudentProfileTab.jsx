import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import TagOutlinedIcon from '@mui/icons-material/TagOutlined';
import CakeOutlinedIcon from '@mui/icons-material/CakeOutlined';
import WcOutlinedIcon from '@mui/icons-material/WcOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import LaptopMacOutlinedIcon from '@mui/icons-material/LaptopMacOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import FamilyRestroomOutlinedIcon from '@mui/icons-material/FamilyRestroomOutlined';
import InfoRow from '../../common/InfoRow';
import StatusChip from '../../management/StatusChip';
import EntityLink from '../../entity/EntityLink';

function StudentProfileTab({ student }) {
  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Typography variant="subtitle2" fontWeight={700}>
          Current Status
        </Typography>
        <StatusChip status={student.accountStatus} />
      </Stack>

      <Stack spacing={2}>
        <Typography variant="subtitle2" fontWeight={700}>Student Information</Typography>
        <InfoRow icon={TagOutlinedIcon}    label="Student ID" value={student.platformUserId} />
        <InfoRow icon={CakeOutlinedIcon}   label="Date of Birth" value={student.dob || '—'} />
        <InfoRow icon={WcOutlinedIcon}     label="Gender" value={student.gender || '—'} />
        <InfoRow icon={PhoneOutlinedIcon}  label="Phone" value={student.phoneNumber || '—'} />
        <InfoRow icon={EmailOutlinedIcon}  label="Email" value={student.email || '—'} />
      </Stack>

      <Stack spacing={2}>
        <Typography variant="subtitle2" fontWeight={700}>Parent Information</Typography>
        <InfoRow
          icon={FamilyRestroomOutlinedIcon}
          label="Parent"
          value={
            student.parentId
              ? <EntityLink entity="family" id={student.parentId} label={student.parentName || 'View Family'} />
              : '—'
          }
        />
        {student.guardianName && (
          <InfoRow icon={FamilyRestroomOutlinedIcon} label="Guardian" value={student.guardianName} />
        )}
      </Stack>

      <Stack spacing={2}>
        <Typography variant="subtitle2" fontWeight={700}>Learning Details</Typography>
        <InfoRow icon={SchoolOutlinedIcon} label="Category" value={student.category} />
        <InfoRow icon={LaptopMacOutlinedIcon} label="Learning Mode" value={student.preferredMode || '—'} />
        <InfoRow icon={HomeOutlinedIcon} label="Location" value={student.address || '—'} />
      </Stack>

      {student.subjects.length > 0 && (
        <Stack spacing={1}>
          <Typography variant="subtitle2" fontWeight={700}>Subjects</Typography>
          <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', rowGap: 0.75 }}>
            {student.subjects.map((subject) => (
              <Chip key={subject} label={subject} size="small" variant="outlined" />
            ))}
          </Stack>
        </Stack>
      )}

      <Stack spacing={1}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="subtitle2" fontWeight={700}>Profile Completion</Typography>
          <Typography variant="body2" color="text.secondary">
            {student.profileCompletion}%
          </Typography>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={student.profileCompletion}
          color={student.profileCompletion >= 80 ? 'success' : student.profileCompletion >= 50 ? 'warning' : 'error'}
        />
      </Stack>

      {student.statusReason && (
        <Box sx={{ p: 1.5, bgcolor: 'warning.light', borderRadius: 1 }}>
          <Typography variant="caption" color="warning.dark" fontWeight={600}>
            Status Reason
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            {student.statusReason}
          </Typography>
        </Box>
      )}
    </Stack>
  );
}

export default StudentProfileTab;
