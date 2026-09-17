import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';

function SectionCard({ title, description, children, footer }) {
  return (
    <Card elevation={0}>
      <CardHeader
        title={
          <Typography variant="h6" fontWeight={600}>
            {title}
          </Typography>
        }
        subheader={description}
        sx={{ pb: 0 }}
      />
      <Divider sx={{ mt: 2 }} />
      <CardContent sx={{ pt: 3 }}>{children}</CardContent>
      {footer && (
        <>
          <Divider />
          <CardActions sx={{ px: 2, py: 1.5, flexWrap: 'wrap', rowGap: 1 }}>{footer}</CardActions>
        </>
      )}
    </Card>
  );
}

export default SectionCard;
