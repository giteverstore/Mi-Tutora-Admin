import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import HistoryEduOutlinedIcon from '@mui/icons-material/HistoryEduOutlined';
import LocalAtmOutlinedIcon from '@mui/icons-material/LocalAtmOutlined';
import LaptopOutlinedIcon from '@mui/icons-material/LaptopOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import TranslateOutlinedIcon from '@mui/icons-material/TranslateOutlined';
import InfoRow from '../../common/InfoRow';

function TutorTeachingTab({ tutor }) {
  return (
    <Stack spacing={2.5}>
      <InfoRow icon={SchoolOutlinedIcon} label="Teaching Category" value={tutor.category || '—'} />
      <InfoRow icon={WorkspacePremiumOutlinedIcon} label="Qualification" value={tutor.qualification || '—'} />
      <InfoRow
        icon={HistoryEduOutlinedIcon}
        label="Experience"
        value={tutor.experience || (tutor.experienceYears ? `${tutor.experienceYears} years` : '—')}
      />
      <InfoRow
        icon={LaptopOutlinedIcon}
        label="Teaching Mode"
        value={tutor.mode ? tutor.mode.charAt(0).toUpperCase() + tutor.mode.slice(1) : '—'}
      />
      {tutor.feeRange && (
        <InfoRow icon={LocalAtmOutlinedIcon} label="Fee Range" value={tutor.feeRange} />
      )}
      {tutor.preferredLocations && (
        <InfoRow icon={PlaceOutlinedIcon} label="Preferred Locations" value={tutor.preferredLocations} />
      )}

      {tutor.subjects.length > 0 && (
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
            Subjects / Technologies / Languages
          </Typography>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            {tutor.subjects.map((subject) => (
              <Chip key={subject} label={subject} size="small" variant="outlined" />
            ))}
          </Stack>
        </Box>
      )}

      {tutor.knownLanguages.length > 0 && (
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
            Languages Spoken
          </Typography>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            {tutor.knownLanguages.map((lang) => (
              <Chip key={lang} label={lang} size="small" variant="outlined" icon={<TranslateOutlinedIcon />} />
            ))}
          </Stack>
        </Box>
      )}
    </Stack>
  );
}

export default TutorTeachingTab;
