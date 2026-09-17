import { useLocation, useNavigate } from 'react-router-dom';
import Drawer from '@mui/material/Drawer';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { navItems } from '../../routes/navConfig';
import { DRAWER_WIDTH, DRAWER_WIDTH_COMPACT } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import { canAccessRoute } from '../../services/routePermissionService';

/**
 * Adapts automatically to screen size:
 *  - Desktop (lg+):   persistent drawer, full width, icon + label.
 *  - Tablet (sm–lg):  persistent mini drawer, icon-only with tooltips.
 *  - Mobile (<sm):    temporary (off-canvas) drawer, toggled from TopAppBar.
 */
function NavigationDrawer({ mobileOpen = false, onMobileClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.between('sm', 'lg'));
  const { user } = useAuth();

  // Hide nav items the current role can't reach — consumes the same central
  // config RoleProtectedRoute enforces, rather than a separate role check.
  const visibleNavItems = navItems.filter((item) => canAccessRoute(user?.role, item.routeKey));

  const handleNavigate = (path) => {
    navigate(path);
    onMobileClose?.();
  };

  function renderNavList(isCompact) {
    return (
      <Box component="nav" aria-label="Main navigation" sx={{ flexGrow: 1 }}>
        <List sx={{ px: 1, py: 2 }}>
          {visibleNavItems.map(({ label, path, icon: Icon }) => {
            const selected = location.pathname === path;
            const button = (
              <ListItemButton
                selected={selected}
                onClick={() => handleNavigate(path)}
                aria-current={selected ? 'page' : undefined}
                sx={isCompact ? { justifyContent: 'center', px: 1.5 } : undefined}
              >
                <ListItemIcon sx={{ minWidth: isCompact ? 0 : 40, justifyContent: 'center' }}>
                  <Icon aria-hidden="true" />
                </ListItemIcon>
                {!isCompact && (
                  <ListItemText primary={label} slotProps={{ primary: { fontWeight: selected ? 600 : 500 } }} />
                )}
              </ListItemButton>
            );
            return (
              <ListItem key={path} disablePadding sx={{ mb: 0.5, display: 'block' }}>
                {isCompact ? (
                  <Tooltip title={label} placement="right">
                    {button}
                  </Tooltip>
                ) : (
                  button
                )}
              </ListItem>
            );
          })}
        </List>
      </Box>
    );
  }

  function renderHeader(isCompact) {
    return (
      <Toolbar sx={{ px: isCompact ? 1.5 : 3, justifyContent: isCompact ? 'center' : 'flex-start' }}>
        {isCompact ? (
          <Typography variant="h6" color="primary.main" fontWeight={700}>
            MT
          </Typography>
        ) : (
          <Box>
            <Typography variant="h6" color="primary.main" fontWeight={700}>
              Mi Tutora
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Admin Dashboard
            </Typography>
          </Box>
        )}
      </Toolbar>
    );
  }

  return (
    <>
      {/* Mobile: temporary off-canvas drawer, full width, opened via TopAppBar's menu button */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          [`& .MuiDrawer-paper`]: { width: DRAWER_WIDTH, boxSizing: 'border-box' },
        }}
      >
        {renderHeader(false)}
        <Divider />
        {renderNavList(false)}
      </Drawer>

      {/* Tablet/Desktop: persistent drawer, mini (icon-only) on tablet, full on desktop */}
      <Drawer
        variant="permanent"
        sx={{
          width: compact ? DRAWER_WIDTH_COMPACT : DRAWER_WIDTH,
          flexShrink: 0,
          display: { xs: 'none', sm: 'block' },
          [`& .MuiDrawer-paper`]: {
            width: compact ? DRAWER_WIDTH_COMPACT : DRAWER_WIDTH,
            boxSizing: 'border-box',
            overflowX: 'hidden',
            transition: theme.transitions.create('width', { duration: theme.transitions.duration.shorter }),
          },
        }}
      >
        {renderHeader(compact)}
        <Divider />
        {renderNavList(compact)}
      </Drawer>
    </>
  );
}

export default NavigationDrawer;
