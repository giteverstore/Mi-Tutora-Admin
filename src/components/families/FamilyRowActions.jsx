import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import PauseCircleOutlinedIcon from '@mui/icons-material/PauseCircleOutlined';
import PlayCircleOutlinedIcon from '@mui/icons-material/PlayCircleOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';

function FamilyRowActions({ family, onView, onRequestSuspend, onRequestReactivate, onRequestTerminate }) {
  const canSuspend    = family.accountStatus === 'active';
  const canReactivate = family.accountStatus === 'suspended';
  const canTerminate  = family.accountStatus !== 'terminated';

  return (
    <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
      <Tooltip title="View">
        <IconButton size="small" onClick={() => onView(family)}>
          <VisibilityOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      {canSuspend && (
        <Tooltip title="Suspend">
          <IconButton size="small" color="warning" onClick={() => onRequestSuspend(family)}>
            <PauseCircleOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {canReactivate && (
        <Tooltip title="Reactivate">
          <IconButton size="small" color="success" onClick={() => onRequestReactivate(family)}>
            <PlayCircleOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {canTerminate && (
        <Tooltip title="Terminate">
          <IconButton size="small" color="error" onClick={() => onRequestTerminate(family)}>
            <BlockOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  );
}

export default FamilyRowActions;
