import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import SectionCard from './SectionCard';

const DEFAULTS = {
  announcementEnabled: false,
  announcementTitle: '',
  announcementMessage: '',
};

const FIELDS = Object.keys(DEFAULTS);

function pick(config) {
  return Object.fromEntries(FIELDS.map((k) => [k, config[k] ?? DEFAULTS[k]]));
}

function validate(draft) {
  const errors = {};
  if (draft.announcementEnabled) {
    if (!draft.announcementTitle.trim()) errors.announcementTitle = 'Required when announcement is enabled.';
    if (!draft.announcementMessage.trim()) errors.announcementMessage = 'Required when announcement is enabled.';
  }
  return errors;
}

function AnnouncementSection({ config, onSave }) {
  const [draft, setDraft] = useState(pick(config));
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const set = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleRestoreDefaults = () => {
    setDraft({ ...DEFAULTS });
    setFieldErrors({});
  };

  const handleSave = async () => {
    const errors = validate(draft);
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }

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
      title="Announcement System"
      description="Display a platform-wide announcement banner to all mobile app users."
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
        <FormControlLabel
          control={
            <Switch
              checked={draft.announcementEnabled}
              onChange={(e) => set('announcementEnabled', e.target.checked)}
              color="info"
            />
          }
          label={
            <Stack>
              <Typography variant="body2" fontWeight={600}>
                Announcement Enabled
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Displays an announcement banner at the top of the mobile app.
              </Typography>
            </Stack>
          }
        />
        <TextField
          label="Announcement Title"
          size="small"
          value={draft.announcementTitle}
          onChange={(e) => set('announcementTitle', e.target.value)}
          error={Boolean(fieldErrors.announcementTitle)}
          helperText={fieldErrors.announcementTitle || 'Short heading shown in the banner.'}
          fullWidth
        />
        <TextField
          label="Announcement Message"
          size="small"
          value={draft.announcementMessage}
          onChange={(e) => set('announcementMessage', e.target.value)}
          error={Boolean(fieldErrors.announcementMessage)}
          helperText={fieldErrors.announcementMessage || 'Body text shown in the banner.'}
          multiline
          minRows={3}
          fullWidth
        />
      </Stack>
    </SectionCard>
  );
}

export default AnnouncementSection;
