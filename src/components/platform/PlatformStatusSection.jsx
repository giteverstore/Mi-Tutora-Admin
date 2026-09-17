import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import SectionCard from './SectionCard';

const DEFAULTS = {
  appEnabled: true,
  maintenanceMode: false,
  maintenanceTitle: '',
  maintenanceMessage: '',
  disabledTitle: '',
  disabledMessage: '',
};

const FIELDS = Object.keys(DEFAULTS);

function pick(config) {
  return Object.fromEntries(FIELDS.map((k) => [k, config[k] ?? DEFAULTS[k]]));
}

function PlatformStatusSection({ config, onSave }) {
  const [draft, setDraft] = useState(pick(config));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const set = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));

  const handleRestoreDefaults = () => setDraft({ ...DEFAULTS });

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);
    try {
      await onSave(draft);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setSaveError(err.message ?? 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionCard
      title="Platform Status"
      description="Control app availability and configure maintenance and disabled-app screens."
      footer={
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', width: '100%', flexWrap: 'wrap', rowGap: 1 }}>
          <Button
            variant="contained"
            size="small"
            onClick={handleSave}
            disabled={saving}
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveOutlinedIcon />}
          >
            {saving ? 'Saving…' : 'Save Changes'}
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={handleRestoreDefaults}
            disabled={saving}
            startIcon={<RestartAltOutlinedIcon />}
          >
            Restore Defaults
          </Button>
          {saveSuccess && (
            <Typography variant="body2" color="success.main" fontWeight={600}>
              Saved
            </Typography>
          )}
          {saveError && (
            <Typography variant="body2" color="error.main">
              {saveError}
            </Typography>
          )}
        </Stack>
      }
    >
      <Stack spacing={3}>
        <Stack spacing={1}>
          <FormControlLabel
            control={
              <Switch
                checked={draft.appEnabled}
                onChange={(e) => set('appEnabled', e.target.checked)}
                color="success"
              />
            }
            label={
              <Stack>
                <Typography variant="body2" fontWeight={600}>
                  App Enabled
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Hard kill switch. When off, all users see the disabled-app screen.
                </Typography>
              </Stack>
            }
          />
          <FormControlLabel
            control={
              <Switch
                checked={draft.maintenanceMode}
                onChange={(e) => set('maintenanceMode', e.target.checked)}
                color="warning"
              />
            }
            label={
              <Stack>
                <Typography variant="body2" fontWeight={600}>
                  Maintenance Mode
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Shows the maintenance screen to all users without signing them out.
                </Typography>
              </Stack>
            }
          />
        </Stack>

        <Divider />

        <Stack spacing={2}>
          <Typography variant="subtitle2" color="text.secondary">
            Maintenance Screen Copy
          </Typography>
          <TextField
            label="Maintenance Title"
            size="small"
            value={draft.maintenanceTitle}
            onChange={(e) => set('maintenanceTitle', e.target.value)}
            helperText="Shown as the heading of the maintenance screen."
            fullWidth
          />
          <TextField
            label="Maintenance Message"
            size="small"
            value={draft.maintenanceMessage}
            onChange={(e) => set('maintenanceMessage', e.target.value)}
            helperText="Shown as the body text of the maintenance screen."
            multiline
            minRows={2}
            fullWidth
          />
        </Stack>

        <Divider />

        <Stack spacing={2}>
          <Typography variant="subtitle2" color="text.secondary">
            Disabled App Screen Copy
          </Typography>
          <Alert severity="info" variant="outlined" sx={{ py: 0.5 }}>
            These fields are shown when App Enabled is turned off.
          </Alert>
          <TextField
            label="Disabled Title"
            size="small"
            value={draft.disabledTitle}
            onChange={(e) => set('disabledTitle', e.target.value)}
            helperText="Shown as the heading of the app-disabled screen."
            fullWidth
          />
          <TextField
            label="Disabled Message"
            size="small"
            value={draft.disabledMessage}
            onChange={(e) => set('disabledMessage', e.target.value)}
            helperText="Shown as the body text of the app-disabled screen."
            multiline
            minRows={2}
            fullWidth
          />
        </Stack>
      </Stack>
    </SectionCard>
  );
}

export default PlatformStatusSection;
