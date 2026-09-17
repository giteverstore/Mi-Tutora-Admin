import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Checkbox from '@mui/material/Checkbox';
import FormGroup from '@mui/material/FormGroup';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import { REFRESH_INTERVAL_OPTIONS, WIDGET_DEFINITIONS } from '../../services/dashboardPreferencesService';

function PreferencesDialog({ open, onClose, preferences, onUpdate, onWidgetVisibleChange, onReset }) {
  if (!preferences) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Dashboard Preferences</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 0.5 }}>
          <FormControlLabel
            control={
              <Switch
                checked={preferences.compactMode}
                onChange={(e) => onUpdate({ compactMode: e.target.checked })}
              />
            }
            label="Compact mode"
          />

          <TextField
            select
            label="Refresh interval"
            size="small"
            value={preferences.refreshInterval}
            onChange={(e) => onUpdate({ refreshInterval: Number(e.target.value) })}
          >
            {REFRESH_INTERVAL_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </TextField>

          <Divider />

          <Stack spacing={1}>
            <Typography variant="subtitle2" fontWeight={700}>
              Visible widgets
            </Typography>
            <FormGroup>
              {WIDGET_DEFINITIONS.map((widget) => (
                <FormControlLabel
                  key={widget.key}
                  control={
                    <Checkbox
                      size="small"
                      checked={preferences.visibleWidgets[widget.key] !== false}
                      onChange={(e) => onWidgetVisibleChange(widget.key, e.target.checked)}
                    />
                  }
                  label={widget.label}
                />
              ))}
            </FormGroup>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onReset} color="inherit">
          Reset to Defaults
        </Button>
        <Button onClick={onClose} variant="contained">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default PreferencesDialog;
