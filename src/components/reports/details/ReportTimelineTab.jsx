import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import PriorityHighOutlinedIcon from '@mui/icons-material/PriorityHighOutlined';
import CurrencyRupeeOutlinedIcon from '@mui/icons-material/CurrencyRupeeOutlined';
import dayjs from '../../../utils/dayjs';

const STAGE_META = {
  submitted: { icon: ArticleOutlinedIcon, color: 'primary' },
  under_review: { icon: FactCheckOutlinedIcon, color: 'warning' },
  resolved: { icon: CheckCircleOutlinedIcon, color: 'success' },
  rejected: { icon: BlockOutlinedIcon, color: 'error' },
  dismissed: { icon: BlockOutlinedIcon, color: 'error' },
  escalated: { icon: PriorityHighOutlinedIcon, color: 'error' },
};

function RefundPlaceholderStep() {
  return (
    <Stack direction="row" spacing={2}>
      <Stack sx={{ alignItems: 'center' }}>
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px dashed',
            borderColor: 'text.disabled',
            color: 'text.disabled',
            flexShrink: 0,
          }}
        >
          <CurrencyRupeeOutlinedIcon fontSize="small" />
        </Box>
      </Stack>
      <Box sx={{ pb: 3 }}>
        <Typography variant="body2" fontWeight={600} color="text.disabled">
          Refunded (Placeholder)
        </Typography>
        <Typography variant="caption" color="text.disabled">
          Not yet processed — refund actions are disabled in this preview.
        </Typography>
      </Box>
    </Stack>
  );
}

function ReportTimelineTab({ item }) {
  const showRefundPlaceholder = item.status === 'resolved' && item.refund.amount > 0;

  return (
    <Stack spacing={0}>
      {item.timeline.map((event, index) => {
        const meta = STAGE_META[event.stage] ?? STAGE_META.submitted;
        const Icon = meta.icon;
        const isLast = index === item.timeline.length - 1 && !showRefundPlaceholder;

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
                  {event.reason}
                </Typography>
              )}
            </Box>
          </Stack>
        );
      })}
      {showRefundPlaceholder && <RefundPlaceholderStep />}
    </Stack>
  );
}

export default ReportTimelineTab;
