import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import SectionCard from './SectionCard';

const FLAGS = [
  {
    key: 'verificationEnabled',
    label: 'Tutor Verification',
    description: 'Allows tutors to submit documents and enter the verification queue.',
  },
  {
    key: 'paymentsEnabled',
    label: 'Payments',
    description: 'Enables the lead unlock payment flow for tutors.',
  },
  {
    key: 'reportsEnabled',
    label: 'Reports & Disputes',
    description: 'Allows tutors to submit dispute reports against parents.',
  },
  {
    key: 'recommendationsEnabled',
    label: 'Tutor Recommendations',
    description: 'Shows recommended students to tutors based on their category.',
  },
  {
    key: 'marketplaceEnabled',
    label: 'Marketplace',
    description: 'Enables the tuition request marketplace that tutors browse.',
  },
  {
    key: 'internationalLeadsEnabled',
    label: 'International Leads',
    description: 'Enables international curriculum tuition requests in the marketplace.',
  },
  {
    key: 'referralsEnabled',
    label: 'Referral System',
    description: 'Enables the referral code and reward system for users.',
  },
];

const DEFAULTS = Object.fromEntries(FLAGS.map((f) => [f.key, true]));
const FLAG_KEYS = FLAGS.map((f) => f.key);

function pick(config) {
  return Object.fromEntries(FLAG_KEYS.map((k) => [k, config[k] ?? DEFAULTS[k]]));
}

function FeatureFlagsSection({ config, onSave }) {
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
      title="Feature Flags"
      description="Enable or disable platform features without a code deployment."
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
      <Grid container spacing={0}>
        {FLAGS.map(({ key, label, description }) => (
          <Grid key={key} size={{ xs: 12, sm: 6 }}>
            <FormControlLabel
              sx={{ alignItems: 'flex-start', py: 1, pr: 2 }}
              control={
                <Switch
                  checked={draft[key]}
                  onChange={(e) => set(key, e.target.checked)}
                  size="small"
                  sx={{ mt: 0.25 }}
                />
              }
              label={
                <Stack sx={{ ml: 0.5 }}>
                  <Typography variant="body2" fontWeight={600}>
                    {label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {description}
                  </Typography>
                </Stack>
              }
            />
          </Grid>
        ))}
      </Grid>
    </SectionCard>
  );
}

export default FeatureFlagsSection;
