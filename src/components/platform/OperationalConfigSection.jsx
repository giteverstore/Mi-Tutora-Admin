import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import SectionCard from './SectionCard';

const DEFAULTS = {
  demoBookingMinHours: 24,
  demoBookingMaxDays: 7,
  leadUnlockExpiryHours: 24,
  reportResolutionSlaHours: 48,
  maxTutorsPerRequest: 1,
};

const FIELDS = Object.keys(DEFAULTS);

function pickDraft(config) {
  return Object.fromEntries(FIELDS.map((k) => [k, String(config[k] ?? DEFAULTS[k])]));
}

function validate(draft) {
  const errors = {};
  const minH = parseInt(draft.demoBookingMinHours, 10);
  const maxD = parseInt(draft.demoBookingMaxDays, 10);
  const expiry = parseInt(draft.leadUnlockExpiryHours, 10);
  const sla = parseInt(draft.reportResolutionSlaHours, 10);
  const maxT = parseInt(draft.maxTutorsPerRequest, 10);

  if (Number.isNaN(minH) || minH < 1) {
    errors.demoBookingMinHours = 'Must be a positive integer (minimum 1 hour).';
  }
  if (Number.isNaN(maxD) || maxD < 1) {
    errors.demoBookingMaxDays = 'Must be a positive integer (minimum 1 day).';
  } else if (!Number.isNaN(minH) && maxD * 24 < minH) {
    errors.demoBookingMaxDays = `Must be ≥ ${Math.ceil(minH / 24)} day(s) to accommodate the minimum lead time.`;
  }
  if (Number.isNaN(expiry) || expiry < 1) {
    errors.leadUnlockExpiryHours = 'Must be a positive integer (minimum 1 hour).';
  }
  if (Number.isNaN(sla) || sla < 1) {
    errors.reportResolutionSlaHours = 'Must be a positive integer (minimum 1 hour).';
  }
  if (Number.isNaN(maxT) || maxT < 1) {
    errors.maxTutorsPerRequest = 'Must be at least 1.';
  }

  return errors;
}

const FIELD_META = [
  {
    key: 'demoBookingMinHours',
    label: 'Demo Booking — Minimum Lead Time (hours)',
    helper: 'Minimum hours before the demo that a booking can be scheduled.',
  },
  {
    key: 'demoBookingMaxDays',
    label: 'Demo Booking — Maximum Advance (days)',
    helper: 'Maximum days ahead of now that a demo can be booked. Must exceed the minimum lead time.',
  },
  {
    key: 'leadUnlockExpiryHours',
    label: 'Lead Unlock Expiry (hours)',
    helper: 'Hours after payment before the unlocked lead expires.',
  },
  {
    key: 'reportResolutionSlaHours',
    label: 'Report Resolution SLA (hours)',
    helper: 'Target hours for admin team to resolve a submitted dispute.',
  },
  {
    key: 'maxTutorsPerRequest',
    label: 'Max Tutors Per Tuition Request',
    helper: 'Maximum number of tutor applications allowed per tuition request.',
  },
];

function OperationalConfigSection({ config, onSave }) {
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
      await onSave(Object.fromEntries(FIELDS.map((k) => [k, parseInt(draft[k], 10)])));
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
      title="Operational Configuration"
      description="Platform timing and capacity limits. Changes take effect immediately for new sessions."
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
      <Grid container spacing={2}>
        {FIELD_META.map(({ key, label, helper }) => (
          <Grid key={key} size={{ xs: 12, sm: 6 }}>
            <TextField
              label={label}
              size="small"
              type="number"
              value={draft[key]}
              onChange={(e) => set(key, e.target.value)}
              error={Boolean(fieldErrors[key])}
              helperText={fieldErrors[key] || helper}
              slotProps={{ htmlInput: { min: 1, step: 1 } }}
              fullWidth
            />
          </Grid>
        ))}
      </Grid>
    </SectionCard>
  );
}

export default OperationalConfigSection;
