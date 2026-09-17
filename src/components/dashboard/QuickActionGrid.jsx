import { memo } from 'react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';

function QuickActionGrid({ actions }) {
  const navigate = useNavigate();

  return (
    <Grid container spacing={2}>
      {actions.map((action) => (
        <Grid key={action.id} size={{ xs: 6, sm: 4, md: 3, lg: 12 / actions.length }}>
          <Card elevation={0} sx={{ height: '100%' }}>
            <CardActionArea
              sx={{ height: '100%' }}
              onClick={() => navigate(action.href)}
            >
              <CardContent sx={{ textAlign: 'center', py: 2.5 }}>
                <Box
                  sx={(theme) => ({
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: alpha((theme.palette[action.color] ?? theme.palette.primary).main, 0.12),
                    color: (theme.palette[action.color] ?? theme.palette.primary).main,
                    mx: 'auto',
                    mb: 1.25,
                  })}
                >
                  <action.icon />
                </Box>
                <Typography variant="body2" fontWeight={600}>
                  {action.label}
                </Typography>
              </CardContent>
            </CardActionArea>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}

// Paired with the memoized combinedQuickActions array in Dashboard.jsx so
// this grid doesn't re-render on every unrelated dashboard update (e.g. live
// verification/report listener ticks).
export default memo(QuickActionGrid);
