import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import SectionCard from './SectionCard';

const DEFAULTS = {
  minSupportedVersionCode: 0,
  recommendedVersionCode: 0,
  latestVersionName: '',
};

function pickDraft(config) {
  return {
    minSupportedVersionCode: String(config.minSupportedVersionCode ?? DEFAULTS.minSupportedVersionCode),
    recommendedVersionCode: String(config.recommendedVersionCode ?? DEFAULTS.recommendedVersionCode),
    latestVersionName: config.latestVersionName ?? DEFAULTS.latestVersionName,
  };
}

function validate(draft) {
  const min = parseInt(draft.minSupportedVersionCode, 10);
  const rec = parseInt(draft.recommendedVersionCode, 10);
  const errors = {};

  if (Number.isNaN(min) || min < 0) {
    errors.minSupportedVersionCode = 'Must be a non-negative integer.';
  }
  if (Number.isNaN(rec) || rec < 0) {
    errors.recommendedVersionCode = 'Must be a non-negative integer.';
  }
  if (!Number.isNaN(min) && !Number.isNaN(rec) && rec < min) {
    errors.recommendedVersionCode = 'Must be ≥ minimum supported version code.';
  }

  return errors;
}

function VersionManagementSection({ config, onSave }) {
  const [draft, setDraft] = useState(pickDraft(config));
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const set = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleRestoreDefaults = () => {
    setDraft(pickDraft(DEFAULTS));
    setFieldErrors({});
  };

  const handleSave = async () => {
    const errors = validate(draft);
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }

    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);
    try {
      await onSave({
        minSupportedVersionCode: parseInt(draft.minSupportedVersionCode, 10),
        recommendedVersionCode: parseInt(draft.recommendedVersionCode, 10),
        latestVersionName: draft.latestVersionName,
      });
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
      title="Version Management"
      description="Control force-upgrade enforcement and version display in the mobile app."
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
      <Stack spacing={2}>
        <TextField
          label="Minimum Supported Version Code"
          size="small"
          type="number"
          value={draft.minSupportedVersionCode}
          onChange={(e) => set('minSupportedVersionCode', e.target.value)}
          error={Boolean(fieldErrors.minSupportedVersionCode)}
          helperText={
            fieldErrors.minSupportedVersionCode ||
            'Users below this version code are force-upgraded. Set to 0 to disable.'
          }
          slotProps={{ htmlInput: { min: 0, step: 1 } }}
          fullWidth
        />
        <TextField
          label="Recommended Version Code"
          size="small"
          type="number"
          value={draft.recommendedVersionCode}
          onChange={(e) => set('recommendedVersionCode', e.target.value)}
          error={Boolean(fieldErrors.recommendedVersionCode)}
          helperText={
            fieldErrors.recommendedVersionCode ||
            'Users below this code see a soft-upgrade prompt. Must be ≥ minimum.'
          }
          slotProps={{ htmlInput: { min: 0, step: 1 } }}
          fullWidth
        />
        <TextField
          label="Latest Version Name"
          size="small"
          value={draft.latestVersionName}
          onChange={(e) => set('latestVersionName', e.target.value)}
          helperText="Human-readable version string shown in the upgrade prompt (e.g. 1.5.2)."
          fullWidth
        />
      </Stack>
    </SectionCard>
  );
}

export default VersionManagementSection;
