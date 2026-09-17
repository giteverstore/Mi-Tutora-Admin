import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Drawer from '@mui/material/Drawer';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';

function EntityDetailsDrawer({
  open,
  onClose,
  title,
  subtitle,
  avatarSrc,
  avatarText,
  headerExtra,
  tabs = [],
  initialTabIndex = 0,
  detailUrl,
}) {
  const [activeTab, setActiveTab] = useState(initialTabIndex);

  useEffect(() => {
    if (open) setActiveTab(initialTabIndex);
  }, [open, title, initialTabIndex]);

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          'aria-label': title ? `${title} details` : 'Entity details',
          sx: { width: { xs: '100%', sm: 480 }, display: 'flex', flexDirection: 'column' },
        },
      }}
    >
      <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start', p: 3, pb: 2 }}>
        <Avatar src={avatarSrc} sx={{ width: 56, height: 56, bgcolor: 'primary.main' }}>
          {avatarText}
        </Avatar>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="h6" fontWeight={700} noWrap>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary" noWrap>
              {subtitle}
            </Typography>
          )}
          {headerExtra && <Box sx={{ mt: 1 }}>{headerExtra}</Box>}
        </Box>
        {detailUrl && (
          <Tooltip title="Open full page">
            <IconButton component={RouterLink} to={detailUrl} size="small" onClick={onClose} aria-label="Open full page">
              <OpenInNewOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        <IconButton onClick={onClose} size="small" aria-label="Close details">
          <CloseOutlinedIcon />
        </IconButton>
      </Stack>
      <Divider />
      <Tabs
        value={activeTab}
        onChange={(_, value) => setActiveTab(value)}
        variant="scrollable"
        scrollButtons="auto"
        aria-label={title ? `${title} detail sections` : 'Detail sections'}
        sx={{ px: 2, borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}
      >
        {tabs.map((tab, index) => (
          <Tab
            key={tab.label}
            label={tab.label}
            id={`entity-drawer-tab-${index}`}
            aria-controls={`entity-drawer-tabpanel-${index}`}
          />
        ))}
      </Tabs>
      <Box
        role="tabpanel"
        id={`entity-drawer-tabpanel-${activeTab}`}
        aria-labelledby={`entity-drawer-tab-${activeTab}`}
        sx={{ p: 3, overflowY: 'auto', flexGrow: 1 }}
      >
        {tabs[activeTab]?.content}
      </Box>
    </Drawer>
  );
}

export default EntityDetailsDrawer;
