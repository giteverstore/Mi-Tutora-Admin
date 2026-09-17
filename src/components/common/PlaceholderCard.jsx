import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ConstructionOutlinedIcon from '@mui/icons-material/ConstructionOutlined';

function PlaceholderCard({ title, description }) {
  return (
    <Card elevation={0}>
      <CardContent sx={{ py: 8 }}>
        <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center' }}>
          <ConstructionOutlinedIcon sx={{ fontSize: 48, color: 'primary.main' }} aria-hidden="true" />
          <Typography variant="h6">{title}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
            {description}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default PlaceholderCard;
