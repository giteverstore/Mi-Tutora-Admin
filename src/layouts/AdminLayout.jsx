import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import TopAppBar from '../components/layout/TopAppBar';
import NavigationDrawer from '../components/layout/NavigationDrawer';
import Footer from '../components/layout/Footer';
import { KeyboardShortcutsProvider } from '../context/KeyboardShortcutsContext';
import { DRAWER_WIDTH, DRAWER_WIDTH_COMPACT } from '../utils/constants';

function AdminLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <KeyboardShortcutsProvider>
      <Box
        component="a"
        href="#main-content"
        className="skip-link"
        sx={{
          position: 'fixed',
          top: 8,
          left: 8,
          zIndex: 2000,
          px: 2,
          py: 1,
          borderRadius: 1,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          typography: 'body2',
          fontWeight: 600,
          textDecoration: 'none',
          transform: 'translateY(-150%)',
          transition: 'transform 0.15s ease-in',
          '&:focus-visible': {
            transform: 'translateY(0)',
          },
        }}
      >
        Skip to main content
      </Box>

      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        <TopAppBar onMenuClick={() => setMobileNavOpen(true)} />
        <NavigationDrawer mobileOpen={mobileNavOpen} onMobileClose={() => setMobileNavOpen(false)} />
        <Box
          component="main"
          id="main-content"
          tabIndex={-1}
          sx={{
            flexGrow: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100vh',
            width: {
              xs: '100%',
              sm: `calc(100% - ${DRAWER_WIDTH_COMPACT}px)`,
              lg: `calc(100% - ${DRAWER_WIDTH}px)`,
            },
            outline: 'none',
          }}
        >
          <Toolbar />
          <Box sx={{ flexGrow: 1, p: { xs: 2, sm: 3 } }}>
            <Outlet />
          </Box>
          <Footer />
        </Box>
      </Box>
    </KeyboardShortcutsProvider>
  );
}

export default AdminLayout;
