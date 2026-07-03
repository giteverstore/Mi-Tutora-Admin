import { Link as RouterLink } from 'react-router-dom';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Rating from '@mui/material/Rating';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';

/**
 * Reusable entity page header — shared across Tutors, Parents, Students.
 *
 * Props:
 *   avatarSrc       optional image URL
 *   avatarText      initials fallback
 *   name            entity display name
 *   platformId      platform ID (MTT######)
 *   statusChips     array of ReactNode (StatusChip components)
 *   rating          number 0–5
 *   totalRatings    number
 *   quickActions    ReactNode (QuickActionPanel)
 *   backHref        optional back link path
 *   backLabel       optional back link label
 */
function EntityHeader({
  avatarSrc,
  avatarText,
  name,
  platformId,
  statusChips = [],
  rating,
  totalRatings,
  quickActions,
  backHref,
  backLabel = 'Back',
}) {
  return (
    <Box>
      {backHref && (
        <Link
          component={RouterLink}
          to={backHref}
          underline="hover"
          color="text.secondary"
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, mb: 2, fontSize: '0.875rem' }}
        >
          <ArrowBackOutlinedIcon sx={{ fontSize: 16 }} />
          {backLabel}
        </Link>
      )}

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2.5}
        sx={{ alignItems: { xs: 'flex-start', sm: 'flex-start' }, flexWrap: 'wrap' }}
      >
        <Avatar
          src={avatarSrc}
          sx={{ width: 72, height: 72, bgcolor: 'primary.main', fontSize: 24, flexShrink: 0 }}
        >
          {avatarText}
        </Avatar>

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', rowGap: 1.5 }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h5" fontWeight={700} sx={{ mb: 0.25 }}>
                {name}
              </Typography>
              {platformId && (
                <Chip
                  label={platformId}
                  size="small"
                  variant="outlined"
                  sx={{ fontFamily: 'monospace', fontSize: '0.7rem', height: 20, mb: 1 }}
                />
              )}
              {statusChips.length > 0 && (
                <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', rowGap: 0.5, mt: 0.5 }}>
                  {statusChips}
                </Stack>
              )}
              {typeof rating === 'number' && rating > 0 && (
                <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', mt: 1 }}>
                  <Rating value={rating} precision={0.1} readOnly size="small" />
                  <Typography variant="body2" fontWeight={600}>
                    {rating.toFixed(1)}
                  </Typography>
                  {typeof totalRatings === 'number' && (
                    <Typography variant="caption" color="text.secondary">
                      ({totalRatings} {totalRatings === 1 ? 'rating' : 'ratings'})
                    </Typography>
                  )}
                </Stack>
              )}
            </Box>

            {quickActions && (
              <Box sx={{ flexShrink: 0 }}>
                {quickActions}
              </Box>
            )}
          </Stack>
        </Box>
      </Stack>

      <Divider sx={{ mt: 3 }} />
    </Box>
  );
}

export default EntityHeader;
