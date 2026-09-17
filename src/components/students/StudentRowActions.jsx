import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import PauseCircleOutlinedIcon from '@mui/icons-material/PauseCircleOutlined';
import PlayCircleOutlinedIcon from '@mui/icons-material/PlayCircleOutlined';

// No "terminate" action — students are never deleted, only deactivated/reactivated.
function StudentRowActions({ student, onView, onRequestDeactivate, onRequestReactivate }) {
  const canDeactivate = student.accountStatus === 'active';
  const canReactivate = student.accountStatus === 'inactive';

  return (
    <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
      <Tooltip title="View">
        <IconButton size="small" onClick={() => onView(student)}>
          <VisibilityOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      {canDeactivate && (
        <Tooltip title="Deactivate">
          <IconButton size="small" color="warning" onClick={() => onRequestDeactivate(student)}>
            <PauseCircleOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {canReactivate && (
        <Tooltip title="Reactivate">
          <IconButton size="small" color="success" onClick={() => onRequestReactivate(student)}>
            <PlayCircleOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  );
}

export default StudentRowActions;
