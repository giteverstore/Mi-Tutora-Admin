import { Outlet } from 'react-router-dom';
import Box from '@mui/material/Box';

function PublicLayout() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'primary.main',
        p: 2,
      }}
    >
      <Outlet />
    </Box>
  );
}

export default PublicLayout;
