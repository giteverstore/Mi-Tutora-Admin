import { useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import KeyboardOutlinedIcon from '@mui/icons-material/KeyboardOutlined';
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';
import InfoRow from '../common/InfoRow';
import { DRAWER_WIDTH, DRAWER_WIDTH_COMPACT, APP_NAME } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import { useKeyboardShortcuts } from '../../context/KeyboardShortcutsContext';

function getInitials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function TopAppBar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { openCommandPalette, openShortcutsHelp } = useKeyboardShortcuts();
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = async () => {
    setMenuAnchor(null);
    await logout();
  };

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: {
            xs: '100%',
            sm: `calc(100% - ${DRAWER_WIDTH_COMPACT}px)`,
            lg: `calc(100% - ${DRAWER_WIDTH}px)`,
          },
          ml: { xs: 0, sm: `${DRAWER_WIDTH_COMPACT}px`, lg: `${DRAWER_WIDTH}px` },
        }}
      >
        <Toolbar sx={{ gap: 1.5 }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            sx={{ display: { xs: 'inline-flex', sm: 'none' } }}
          >
            <MenuOutlinedIcon />
          </IconButton>
          <SchoolOutlinedIcon aria-hidden="true" sx={{ display: { xs: 'none', sm: 'block' } }} />
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, minWidth: 0 }}>
            {APP_NAME}
          </Typography>

          <Tooltip title="Search (Ctrl+K or /)">
            <IconButton color="inherit" onClick={openCommandPalette} aria-label="Open command palette">
              <SearchOutlinedIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Keyboard shortcuts (?)">
            <IconButton
              color="inherit"
              onClick={openShortcutsHelp}
              aria-label="View keyboard shortcuts"
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            >
              <KeyboardOutlinedIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Notifications">
            <IconButton color="inherit" aria-label="Notifications" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
              <NotificationsNoneOutlinedIcon />
            </IconButton>
          </Tooltip>
          <Box sx={{ ml: 1 }}>
            <IconButton
              onClick={(event) => setMenuAnchor(event.currentTarget)}
              size="small"
              aria-label="Account menu"
              aria-haspopup="true"
              aria-expanded={Boolean(menuAnchor)}
            >
              <Avatar sx={{ width: 34, height: 34, bgcolor: 'secondary.main', color: 'secondary.contrastText' }}>
                {user ? getInitials(user.name) : 'A'}
              </Avatar>
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        slotProps={{ list: { 'aria-label': 'Account menu' } }}
      >
        <Box sx={{ px: 2, py: 1.5, minWidth: 200 }}>
          <Typography variant="subtitle2" fontWeight={700} noWrap>
            {user?.name}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {user?.email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem
          onClick={() => {
            setMenuAnchor(null);
            setProfileOpen(true);
          }}
        >
          <ListItemIcon>
            <PersonOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Profile</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            setMenuAnchor(null);
            openShortcutsHelp();
          }}
        >
          <ListItemIcon>
            <KeyboardOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Keyboard Shortcuts</ListItemText>
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Logout</ListItemText>
        </MenuItem>
      </Menu>

      <Dialog open={profileOpen} onClose={() => setProfileOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Profile</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center', mb: 2 }}>
            <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main', fontSize: 22 }}>
              {user ? getInitials(user.name) : 'A'}
            </Avatar>
            <Typography variant="h6" fontWeight={700}>
              {user?.name}
            </Typography>
          </Stack>
          <Stack spacing={2}>
            <InfoRow icon={EmailOutlinedIcon} label="Email" value={user?.email} />
            <InfoRow icon={BadgeOutlinedIcon} label="Role" value={user?.role} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setProfileOpen(false)} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default TopAppBar;
