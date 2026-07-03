import { useState } from 'react';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import PauseCircleOutlinedIcon from '@mui/icons-material/PauseCircleOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import MoreVertOutlinedIcon from '@mui/icons-material/MoreVertOutlined';
import RestoreOutlinedIcon from '@mui/icons-material/RestoreOutlined';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';

function TutorRowActions({ tutor, onView, onSuspend, onTerminate, onReactivate, onResetVerification }) {
  const [menuAnchor, setMenuAnchor] = useState(null);

  const canSuspend = tutor.accountStatus === 'active';
  const canTerminate = tutor.accountStatus !== 'terminated';
  const canReactivate = tutor.accountStatus === 'suspended';
  const canResetVerification = tutor.verificationStatus !== 'not_submitted';

  const moreActions = [
    canReactivate && { label: 'Reactivate', icon: RestoreOutlinedIcon, onClick: () => onReactivate(tutor) },
    canResetVerification && { label: 'Reset Verification', icon: RestartAltOutlinedIcon, onClick: () => onResetVerification(tutor) },
  ].filter(Boolean);

  return (
    <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
      <Tooltip title="View">
        <IconButton size="small" onClick={() => onView(tutor)}>
          <VisibilityOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      {canSuspend && (
        <Tooltip title="Suspend">
          <IconButton size="small" color="warning" onClick={() => onSuspend(tutor)}>
            <PauseCircleOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {canTerminate && (
        <Tooltip title="Terminate">
          <IconButton size="small" color="error" onClick={() => onTerminate(tutor)}>
            <BlockOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {moreActions.length > 0 && (
        <>
          <Tooltip title="More">
            <IconButton size="small" onClick={(e) => setMenuAnchor(e.currentTarget)}>
              <MoreVertOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
            {moreActions.map((action) => (
              <MenuItem
                key={action.label}
                onClick={() => {
                  setMenuAnchor(null);
                  action.onClick();
                }}
              >
                <ListItemIcon>
                  <action.icon fontSize="small" />
                </ListItemIcon>
                <ListItemText>{action.label}</ListItemText>
              </MenuItem>
            ))}
          </Menu>
        </>
      )}
    </Stack>
  );
}

export default TutorRowActions;
