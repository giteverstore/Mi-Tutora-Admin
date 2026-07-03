import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import LocationCityOutlinedIcon from '@mui/icons-material/LocationCityOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import WorkOutlinedIcon from '@mui/icons-material/WorkOutlined';
import WcOutlinedIcon from '@mui/icons-material/WcOutlined';
import TagOutlinedIcon from '@mui/icons-material/TagOutlined';
import InfoRow from '../../common/InfoRow';
import StatusChip from '../../management/StatusChip';

function FamilyProfileTab({ family }) {
  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Typography variant="subtitle2" fontWeight={700}>
          Account Status
        </Typography>
        <StatusChip status={family.accountStatus} />
      </Stack>

      <Stack spacing={2}>
        <Typography variant="subtitle2" fontWeight={700}>Contact</Typography>
        <InfoRow icon={TagOutlinedIcon}          label="Parent ID"   value={family.platformUserId} />
        <InfoRow icon={EmailOutlinedIcon}        label="Email"       value={family.email || '—'} />
        <InfoRow icon={PhoneOutlinedIcon}        label="Phone"       value={family.phone || '—'} />
        <InfoRow icon={WcOutlinedIcon}           label="Gender"      value={family.gender || '—'} />
        <InfoRow icon={WorkOutlinedIcon}         label="Occupation"  value={family.occupation || '—'} />
      </Stack>

      <Stack spacing={2}>
        <Typography variant="subtitle2" fontWeight={700}>Address</Typography>
        <InfoRow icon={HomeOutlinedIcon}         label="Area"        value={family.area || '—'} />
        <InfoRow icon={LocationCityOutlinedIcon} label="City"        value={family.city || '—'} />
      </Stack>

      {family.profileCompletion !== undefined && (
        <Stack spacing={1}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="subtitle2" fontWeight={700}>Profile Completion</Typography>
            <Typography variant="body2" color="text.secondary">
              {family.profileCompletion}%
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={family.profileCompletion}
            color={family.profileCompletion >= 80 ? 'success' : family.profileCompletion >= 50 ? 'warning' : 'error'}
          />
        </Stack>
      )}

      {family.statusReason && (
        <Box sx={{ p: 1.5, bgcolor: 'warning.light', borderRadius: 1 }}>
          <Typography variant="caption" color="warning.dark" fontWeight={600}>
            Status Reason
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            {family.statusReason}
          </Typography>
        </Box>
      )}
    </Stack>
  );
}

export default FamilyProfileTab;
