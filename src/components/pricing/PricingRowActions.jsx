import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ToggleOnOutlinedIcon from '@mui/icons-material/ToggleOnOutlined';
import ToggleOffOutlinedIcon from '@mui/icons-material/ToggleOffOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';

function PricingRowActions({ rule, onView, onEditPrice, onRequestEnable, onRequestDisable, onViewHistory }) {
  return (
    <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
      <Tooltip title="View">
        <IconButton size="small" onClick={() => onView(rule)}>
          <VisibilityOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Edit Price">
        <IconButton size="small" onClick={() => onEditPrice(rule)}>
          <EditOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      {rule.enabled ? (
        <Tooltip title="Disable">
          <IconButton size="small" color="warning" onClick={() => onRequestDisable(rule)}>
            <ToggleOffOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ) : (
        <Tooltip title="Enable">
          <IconButton size="small" color="success" onClick={() => onRequestEnable(rule)}>
            <ToggleOnOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      <Tooltip title="View History">
        <IconButton size="small" onClick={() => onViewHistory(rule)}>
          <HistoryOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}

export default PricingRowActions;
