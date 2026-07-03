import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import dayjs from '../../../utils/dayjs';

const STAGE_META = {
  submitted: { icon: ArticleOutlinedIcon, color: 'primary' },
  viewed: { icon: VisibilityOutlinedIcon, color: 'info' },
  approved: { icon: CheckCircleOutlinedIcon, color: 'success' },
  rejected: { icon: BlockOutlinedIcon, color: 'error' },
  needs_reupload: { icon: UploadFileOutlinedIcon, color: 'warning' },
};

function VerificationTimelineTab({ item }) {
  return (
    <Stack spacing={0}>
      {item.timeline.map((event, index) => {
        const meta = STAGE_META[event.stage] ?? STAGE_META.submitted;
        const Icon = meta.icon;
        const isLast = index === item.timeline.length - 1;

        return (
          <Stack key={event.id} direction="row" spacing={2}>
            <Stack sx={{ alignItems: 'center' }}>
              <Box
                sx={(theme) => ({
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: alpha(theme.palette[meta.color].main, 0.12),
                  color: theme.palette[meta.color].main,
                  flexShrink: 0,
                })}
              >
                <Icon fontSize="small" />
              </Box>
              {!isLast && <Box sx={{ width: 2, flexGrow: 1, bgcolor: 'divider', my: 0.5 }} />}
            </Stack>
            <Box sx={{ pb: 3 }}>
              <Typography variant="body2" fontWeight={600}>
                {event.label}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {event.date ? dayjs(event.date).format('MMM D, YYYY · h:mm A') : '—'}
              </Typography>
              {event.reason && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                  Reason: {event.reason}
                </Typography>
              )}
            </Box>
          </Stack>
        );
      })}
    </Stack>
  );
}

export default VerificationTimelineTab;
