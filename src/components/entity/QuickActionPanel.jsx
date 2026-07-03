import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import MoreVertOutlinedIcon from '@mui/icons-material/MoreVertOutlined';
import { useState } from 'react';

/**
 * Contextual action panel for entity headers.
 *
 * primary:   up to 2 actions rendered as Buttons (most common actions)
 * secondary: overflow actions rendered in a "More" dropdown menu
 *
 * Action shape: { label, icon: Component, onClick, color, disabled }
 */
function QuickActionPanel({ primary = [], secondary = [] }) {
  const [anchorEl, setAnchorEl] = useState(null);

  const visiblePrimary = primary.filter(Boolean).slice(0, 2);
  const visibleSecondary = secondary.filter(Boolean);

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
      {visiblePrimary.map((action) => {
        const Icon = action.icon;
        return (
          <Button
            key={action.label}
            size="small"
            variant="outlined"
            color={action.color ?? 'primary'}
            disabled={action.disabled ?? false}
            onClick={action.onClick}
            startIcon={Icon ? <Icon /> : undefined}
          >
            {action.label}
          </Button>
        );
      })}

      {visibleSecondary.length > 0 && (
        <>
          <Tooltip title="More actions">
            <span>
              <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)}>
                <MoreVertOutlinedIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            {visibleSecondary.map((action) => {
              const Icon = action.icon;
              return (
                <MenuItem
                  key={action.label}
                  disabled={action.disabled ?? false}
                  onClick={() => {
                    setAnchorEl(null);
                    action.onClick?.();
                  }}
                >
                  {Icon && (
                    <ListItemIcon>
                      <Icon fontSize="small" />
                    </ListItemIcon>
                  )}
                  <ListItemText>{action.label}</ListItemText>
                </MenuItem>
              );
            })}
          </Menu>
        </>
      )}
    </Stack>
  );
}

export default QuickActionPanel;
