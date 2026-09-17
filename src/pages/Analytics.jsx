import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';

import PageHeader from '../components/common/PageHeader';
import AnalyticsFilters from '../components/analytics/AnalyticsFilters';
import OverviewSection from '../components/analytics/sections/OverviewSection';
import GrowthSection from '../components/analytics/sections/GrowthSection';
import CategoryDistributionSection from '../components/analytics/sections/CategoryDistributionSection';
import ClassDistributionSection from '../components/analytics/sections/ClassDistributionSection';
import BoardDistributionSection from '../components/analytics/sections/BoardDistributionSection';
import TutorAnalyticsSection from '../components/analytics/sections/TutorAnalyticsSection';
import RequestAnalyticsSection from '../components/analytics/sections/RequestAnalyticsSection';
import ReportAnalyticsSection from '../components/analytics/sections/ReportAnalyticsSection';
import useAnalytics from '../hooks/useAnalytics';

function ExportButtons() {
  return (
    <Stack direction="row" spacing={1.5}>
      <Tooltip title="Coming Soon">
        <span>
          <Button variant="outlined" size="small" startIcon={<FileDownloadOutlinedIcon />} disabled>
            Export CSV
          </Button>
        </span>
      </Tooltip>
      <Tooltip title="Coming Soon">
        <span>
          <Button variant="outlined" size="small" startIcon={<PictureAsPdfOutlinedIcon />} disabled>
            Export PDF
          </Button>
        </span>
      </Tooltip>
    </Stack>
  );
}

function AnalyticsLoadingSkeleton() {
  return (
    <Box role="status" aria-live="polite" aria-label="Loading analytics">
      <Stack spacing={1.5}>
        <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 1 }} />
        <Skeleton variant="rectangular" height={220} sx={{ borderRadius: 1 }} />
        <Skeleton variant="rectangular" height={220} sx={{ borderRadius: 1 }} />
      </Stack>
    </Box>
  );
}

function Analytics() {
  const {
    loading,
    error,
    filters,
    setFilter,
    clearFilters,
    overview,
    growth,
    studentTrend,
    categoryDistribution,
    classDistribution,
    boardDistribution,
    tutorAnalytics,
    requestAnalytics,
    reportAnalytics,
    cityOptions,
    categoryOptions,
  } = useAnalytics();

  return (
    <>
      <PageHeader
        title="Operational Analytics"
        breadcrumbs={[{ label: 'Operational Analytics' }]}
        action={<ExportButtons />}
      />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load analytics: {error.message ?? String(error)}
        </Alert>
      )}

      {loading ? (
        <AnalyticsLoadingSkeleton />
      ) : (
        <>
          <OverviewSection overview={overview} />

          <AnalyticsFilters
            filters={filters}
            setFilter={setFilter}
            clearFilters={clearFilters}
            categoryOptions={categoryOptions}
            cityOptions={cityOptions}
          />

          <GrowthSection growth={growth} studentTrend={studentTrend} />
          <CategoryDistributionSection categoryDistribution={categoryDistribution} />
          <ClassDistributionSection classDistribution={classDistribution} />
          <BoardDistributionSection boardDistribution={boardDistribution} />
          <TutorAnalyticsSection tutorAnalytics={tutorAnalytics} />
          <RequestAnalyticsSection requestAnalytics={requestAnalytics} />
          <ReportAnalyticsSection reportAnalytics={reportAnalytics} />
        </>
      )}
    </>
  );
}

export default Analytics;
