import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';

import PageHeader from '../components/common/PageHeader';
import PlatformStatusSection from '../components/platform/PlatformStatusSection';
import VersionManagementSection from '../components/platform/VersionManagementSection';
import AnnouncementSection from '../components/platform/AnnouncementSection';
import OperationalConfigSection from '../components/platform/OperationalConfigSection';
import FeatureFlagsSection from '../components/platform/FeatureFlagsSection';
import usePlatformConfig from '../hooks/usePlatformConfig';
import dayjs from '../utils/dayjs';

function PlatformConfig() {
  const { config, loading, error, saveSection } = usePlatformConfig();

  const subtitle = config?.updatedAt
    ? `Last updated ${dayjs(config.updatedAt).fromNow()}`
    : undefined;

  return (
    <>
      <PageHeader
        title="Platform Control Center"
        breadcrumbs={[{ label: 'Platform Config' }]}
      />

      {subtitle && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 3, mt: -1 }}>
          {subtitle}
        </Typography>
      )}

      {loading && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 6 }}>
          <CircularProgress size={24} />
          <Typography color="text.secondary">Loading platform configuration…</Typography>
        </Box>
      )}

      {!loading && error && (
        <Alert severity="error" icon={<TuneOutlinedIcon />} sx={{ mb: 3 }}>
          Failed to load platform configuration: {error.message ?? String(error)}
        </Alert>
      )}

      {!loading && config && (
        <Stack spacing={3}>
          <PlatformStatusSection
            config={config.platformStatus}
            onSave={(fields) => saveSection('platformStatus', fields)}
          />
          <VersionManagementSection
            config={config.versionConfig}
            onSave={(fields) => saveSection('versionConfig', fields)}
          />
          <AnnouncementSection
            config={config.announcement}
            onSave={(fields) => saveSection('announcement', fields)}
          />
          <OperationalConfigSection
            config={config.operationalConfig}
            onSave={(fields) => saveSection('operationalConfig', fields)}
          />
          <FeatureFlagsSection
            config={config.featureFlags}
            onSave={(fields) => saveSection('featureFlags', fields)}
          />
        </Stack>
      )}
    </>
  );
}

export default PlatformConfig;
