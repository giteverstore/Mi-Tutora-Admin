import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import FamilyRestroomOutlinedIcon from '@mui/icons-material/FamilyRestroomOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import Groups2OutlinedIcon from '@mui/icons-material/Groups2Outlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import { useRecentlyViewed } from '../../hooks/useRecentlyViewed';
import SectionCard from './SectionCard';
import dayjs from '../../utils/dayjs';

const ENTITY_META = {
  tutor:        { icon: SchoolOutlinedIcon,          color: 'primary',   label: 'Tutor' },
  family:       { icon: FamilyRestroomOutlinedIcon,  color: 'info',      label: 'Family' },
  report:       { icon: AssessmentOutlinedIcon,       color: 'error',     label: 'Report' },
  verification: { icon: VerifiedOutlinedIcon,         color: 'warning',   label: 'Verification' },
  student:      { icon: Groups2OutlinedIcon,          color: 'secondary', label: 'Student' },
};

function RecentItem({ item, onNavigate }) {
  const meta = ENTITY_META[item.type] ?? ENTITY_META.tutor;
  const Icon = meta.icon;
  const timeAgo = dayjs(item.viewedAt).fromNow();

  return (
    <ButtonBase
      onClick={() => onNavigate(item.url)}
      sx={(theme) => ({
        display: 'flex',
        width: '100%',
        textAlign: 'left',
        borderRadius: 1.5,
        px: 1.25,
        py: 0.875,
        '&:hover': { bgcolor: theme.palette.action.hover },
        transition: 'background-color 0.15s',
      })}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', width: '100%' }}>
        <Box
          sx={(theme) => ({
            width: 32,
            height: 32,
            borderRadius: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            bgcolor: alpha(theme.palette[meta.color].main, 0.1),
          })}
        >
          <Icon sx={(theme) => ({ fontSize: 15, color: theme.palette[meta.color].main })} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" fontWeight={500} noWrap>
            {item.label}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {meta.label} · {timeAgo}
          </Typography>
        </Box>
      </Stack>
    </ButtonBase>
  );
}

function RecentlyViewedPanel({ maxVisible = 10 }) {
  const navigate = useNavigate();
  const { getItems, clearItems } = useRecentlyViewed();
  const [items, setItems] = useState([]);

  const reload = useCallback(() => setItems(getItems()), [getItems]);

  // Reload from localStorage on mount and when the component re-renders
  useEffect(() => {
    reload();
    // Refresh when window is focused (user navigated away and came back)
    const onFocus = () => reload();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [reload]);

  const handleNavigate = (url) => {
    navigate(url);
    // Brief delay then reload to pick up the newly added item
    setTimeout(reload, 200);
  };

  const handleClear = () => {
    clearItems();
    setItems([]);
  };

  const visible = items.slice(0, maxVisible);

  return (
    <SectionCard
      title="Recently Viewed"
      subtitle={items.length > 0 ? `${items.length} of last 20 entities` : 'No history yet'}
      action={
        items.length > 0 && (
          <Tooltip title="Clear history">
            <IconButton size="small" onClick={handleClear}>
              <DeleteOutlinedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        )
      }
    >
      {visible.length === 0 ? (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', py: 1.5 }}>
          <HistoryOutlinedIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
          <Typography variant="body2" color="text.secondary">
            Visit a tutor, family, report or verification to populate this panel.
          </Typography>
        </Stack>
      ) : (
        <Box sx={{ mx: -1.25 }}>
          {visible.map((item) => (
            <RecentItem key={`${item.type}-${item.id}`} item={item} onNavigate={handleNavigate} />
          ))}
          {items.length > maxVisible && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', px: 1.25, pt: 1 }}
            >
              +{items.length - maxVisible} more in history
            </Typography>
          )}
        </Box>
      )}
    </SectionCard>
  );
}

export default RecentlyViewedPanel;
