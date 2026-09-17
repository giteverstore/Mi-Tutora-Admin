import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';

function LoadingSkeleton({ rows = 5, columns = 6 }) {
  return (
    <Stack spacing={1.5} sx={{ p: 2 }} role="status" aria-live="polite" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <Stack key={rowIndex} direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <Skeleton variant="circular" width={32} height={32} />
          {Array.from({ length: columns - 1 }).map((__, colIndex) => (
            <Box key={colIndex} sx={{ flex: 1 }}>
              <Skeleton variant="text" sx={{ fontSize: '0.875rem' }} />
            </Box>
          ))}
        </Stack>
      ))}
    </Stack>
  );
}

export default LoadingSkeleton;
