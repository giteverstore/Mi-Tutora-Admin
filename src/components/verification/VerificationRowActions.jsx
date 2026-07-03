import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';

function VerificationRowActions({ item, onReview, onRequestApprove, onRequestReject, onRequestReupload }) {
  return (
    <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
      <Tooltip title="Review">
        <IconButton size="small" onClick={() => onReview(item)}>
          <VisibilityOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      {item.status !== 'approved' && (
        <Tooltip title="Approve">
          <IconButton size="small" color="success" onClick={() => onRequestApprove(item)}>
            <CheckCircleOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {item.status !== 'rejected' && (
        <Tooltip title="Reject">
          <IconButton size="small" color="error" onClick={() => onRequestReject(item)}>
            <BlockOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {item.status !== 'needs_reupload' && (
        <Tooltip title="Request Re-upload">
          <IconButton size="small" color="warning" onClick={() => onRequestReupload(item)}>
            <UploadFileOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  );
}

export default VerificationRowActions;
