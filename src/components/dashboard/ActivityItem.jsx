import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';
import SellOutlinedIcon from '@mui/icons-material/SellOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import dayjs from '../../utils/dayjs';

const ACTIVITY_META = {
  verification: { icon: VerifiedOutlinedIcon, color: 'success' },
  registration: { icon: PersonAddAltOutlinedIcon, color: 'info' },
  pricing: { icon: SellOutlinedIcon, color: 'warning' },
  report: { icon: AssessmentOutlinedIcon, color: 'secondary' },
  demo: { icon: EventAvailableOutlinedIcon, color: 'primary' },
};

function ActivityItem({ type, title, description, timestamp }) {
  const meta = ACTIVITY_META[type] ?? ACTIVITY_META.demo;
  const Icon = meta.icon;

  return (
    <Stack
      direction="row"
      spacing={2}
      sx={{
        alignItems: 'flex-start',
        py: 1.5,
        px: 1,
        borderRadius: 2,
        transition: 'background-color 0.15s ease',
        '&:hover': { bgcolor: 'action.hover' },
      }}
    >
      <Box
        sx={(theme) => ({
          width: 36,
          height: 36,
          flexShrink: 0,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: alpha(theme.palette[meta.color].main, 0.12),
          color: theme.palette[meta.color].main,
        })}
      >
        <Icon fontSize="small" />
      </Box>
      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
        <Typography variant="body2" fontWeight={600}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {dayjs(timestamp).fromNow()}
        </Typography>
      </Box>
    </Stack>
  );
}

export default ActivityItem;
