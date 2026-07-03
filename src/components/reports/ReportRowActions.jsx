import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import AssignmentIndOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';

function ReportRowActions({ item, onReview, onRequestAssign, onRequestResolve, onRequestReject }) {
  return (
    <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
      <Tooltip title="Review">
        <IconButton size="small" onClick={() => onReview(item)}>
          <VisibilityOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      {item.status === 'pending' && (
        <Tooltip title="Assign to Me">
          <IconButton size="small" color="warning" onClick={() => onRequestAssign(item)}>
            <AssignmentIndOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {item.status === 'under_review' && (
        <Tooltip title="Resolve">
          <IconButton size="small" color="success" onClick={() => onRequestResolve(item)}>
            <CheckCircleOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {item.status !== 'rejected' && item.status !== 'dismissed' && item.status !== 'resolved' && (
        <Tooltip title="Reject">
          <IconButton size="small" color="error" onClick={() => onRequestReject(item)}>
            <BlockOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  );
}

export default ReportRowActions;
