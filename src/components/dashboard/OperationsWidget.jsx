import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Divider from '@mui/material/Divider';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useNavigate } from 'react-router-dom';
import SectionCard from './SectionCard';

function OperationsWidget({
  title,
  items,
  renderItem,
  emptyText = 'All clear',
  viewAllHref,
  loading,
  skeletonCount = 4,
}) {
  const navigate = useNavigate();

  const action = viewAllHref ? (
    <Button
      size="small"
      endIcon={<ChevronRightIcon />}
      onClick={() => navigate(viewAllHref)}
      sx={{ flexShrink: 0 }}
    >
      View All
    </Button>
  ) : null;

  return (
    <SectionCard title={title} action={action} contentSx={{ pt: 0.5, pb: 1 }}>
      {loading ? (
        Array.from({ length: skeletonCount }).map((_, i) => (
          <Box key={i} sx={{ py: 1.25 }}>
            <Skeleton variant="text" width="65%" height={20} />
            <Skeleton variant="text" width="45%" height={16} />
            {i < skeletonCount - 1 && <Divider sx={{ mt: 1 }} />}
          </Box>
        ))
      ) : items.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ py: 2.5, textAlign: 'center' }}>
          {emptyText}
        </Typography>
      ) : (
        items.map((item, index) => (
          <Box key={item.id ?? index}>
            <Box sx={{ py: 1.25 }}>{renderItem(item)}</Box>
            {index < items.length - 1 && <Divider />}
          </Box>
        ))
      )}
    </SectionCard>
  );
}

export default OperationsWidget;
