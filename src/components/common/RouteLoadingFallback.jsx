import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';

// Suspense fallback shown briefly while a lazy-loaded route's chunk downloads.
function RouteLoadingFallback() {
  return (
    <Box sx={{ display: 'flex', minHeight: '50vh', alignItems: 'center', justifyContent: 'center' }}>
      <CircularProgress />
    </Box>
  );
}

export default RouteLoadingFallback;
