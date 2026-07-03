import { useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Rating from '@mui/material/Rating';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import { RatingsRepository } from '../../../repositories/ratingsRepository';
import dayjs from '../../../utils/dayjs';

function TutorRatingsTab({ tutorId }) {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    RatingsRepository.getRatingsForTutor(tutorId)
      .then((data) => { if (!cancelled) { setRatings(data); setLoading(false); } })
      .catch((err) => { if (!cancelled) { setError(err); setLoading(false); } });
    return () => { cancelled = true; };
  }, [tutorId]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">Failed to load ratings: {error.message ?? String(error)}</Alert>;
  }

  if (ratings.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No ratings received yet.
      </Typography>
    );
  }

  const avg = ratings.reduce((sum, r) => sum + r.stars, 0) / ratings.length;

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Rating value={avg} precision={0.1} readOnly size="small" />
        <Typography variant="body2" fontWeight={700}>
          {avg.toFixed(1)}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          ({ratings.length} {ratings.length === 1 ? 'rating' : 'ratings'})
        </Typography>
      </Stack>

      <Stack spacing={0} divider={<Divider />}>
        {ratings.map((rating) => (
          <Box key={rating.id} sx={{ py: 1.5 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
              <Rating value={rating.stars} readOnly size="small" />
              <Typography variant="body2" fontWeight={600}>
                {rating.stars}/5
              </Typography>
            </Stack>
            {rating.review && (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                "{rating.review}"
              </Typography>
            )}
            <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
              <CalendarTodayOutlinedIcon sx={{ color: 'text.secondary', fontSize: 12 }} />
              <Typography variant="caption" color="text.secondary">
                {rating.createdAt ? dayjs(rating.createdAt).format('MMM D, YYYY') : '—'}
              </Typography>
            </Stack>
          </Box>
        ))}
      </Stack>
    </Stack>
  );
}

export default TutorRatingsTab;
