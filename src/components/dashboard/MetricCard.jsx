import { memo } from 'react';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Skeleton from '@mui/material/Skeleton';
import { alpha } from '@mui/material/styles';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { useNavigate } from 'react-router-dom';

function MetricCard({ icon: Icon, label, value, color = 'primary', href, loading }) {
  const navigate = useNavigate();
  const clickable = !!href;

  const body = (
    <CardContent>
      <Stack direction="row" sx={{ alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5 }}>
        <Box
          sx={(theme) => ({
            width: 40,
            height: 40,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: alpha(theme.palette[color].main, 0.12),
            color: theme.palette[color].main,
            flexShrink: 0,
          })}
        >
          {loading ? <Skeleton variant="rectangular" width={20} height={20} /> : <Icon fontSize="small" />}
        </Box>
        {clickable && !loading && (
          <OpenInNewIcon sx={{ fontSize: 14, color: 'text.disabled', mt: 0.5 }} />
        )}
      </Stack>
      {loading ? (
        <>
          <Skeleton variant="text" width="55%" height={44} />
          <Skeleton variant="text" width="75%" height={18} sx={{ mt: 0.5 }} />
        </>
      ) : (
        <>
          <Typography variant="h4" fontWeight={700} sx={{ lineHeight: 1.2, wordBreak: 'break-word' }}>
            {value ?? '—'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, wordBreak: 'break-word' }}>
            {label}
          </Typography>
        </>
      )}
    </CardContent>
  );

  if (clickable) {
    return (
      <Card elevation={0} sx={{ height: '100%' }}>
        <CardActionArea sx={{ height: '100%', alignItems: 'flex-start' }} onClick={() => navigate(href)}>
          {body}
        </CardActionArea>
      </Card>
    );
  }

  return (
    <Card elevation={0} sx={{ height: '100%' }}>
      {body}
    </Card>
  );
}

// Rendered up to a dozen times per Dashboard row and re-created on every
// dashboard render (including unrelated live-listener ticks) — memoized since
// its props are plain primitives that rarely change between those renders.
export default memo(MetricCard);
