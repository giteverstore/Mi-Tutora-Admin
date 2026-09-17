import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';

function SectionCard({ title, subtitle, action, children, sx, contentSx }) {
  return (
    <Card elevation={0} sx={{ height: '100%', ...sx }}>
      {title && (
        <>
          <Box sx={{ px: 2, pt: 2, pb: 1.5 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              sx={{ alignItems: { xs: 'flex-start', sm: 'flex-start' }, justifyContent: 'space-between' }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle1" fontWeight={700}>
                  {title}
                </Typography>
                {subtitle && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                    {subtitle}
                  </Typography>
                )}
              </Box>
              {action && (
                <Box sx={{ flexShrink: 0 }}>
                  {action}
                </Box>
              )}
            </Stack>
          </Box>
          <Divider />
        </>
      )}
      <CardContent sx={{ pt: title ? 1.5 : 2, ...contentSx }}>
        {children}
      </CardContent>
    </Card>
  );
}

export default SectionCard;
