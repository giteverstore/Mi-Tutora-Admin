import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Divider from '@mui/material/Divider';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import { useNavigate } from 'react-router-dom';
import SectionCard from './SectionCard';
import EmptyState from '../management/EmptyState';

function OperationsWidget({
  title,
  items,
  renderItem,
  emptyText = 'All clear',
  emptyIcon = CheckCircleOutlinedIcon,
  viewAllHref,
  loading,
  skeletonCount = 4,
  indicator,
}) {
  const navigate = useNavigate();

  const viewAllButton = viewAllHref ? (
    <Button
      size="small"
      endIcon={<ChevronRightIcon />}
      onClick={() => navigate(viewAllHref)}
      sx={{ flexShrink: 0 }}
    >
      View All
    </Button>
  ) : null;

  const action = (indicator || viewAllButton) ? (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
      {indicator}
      {viewAllButton}
    </Stack>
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
        <EmptyState compact icon={emptyIcon} title={emptyText} />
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
