import { useState } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';

import PageHeader from '../components/common/PageHeader';
import AnalyticsRangeFilter from '../components/analytics/AnalyticsRangeFilter';
import GrowthSection from '../components/analytics/sections/GrowthSection';
import MarketplaceSection from '../components/analytics/sections/MarketplaceSection';
import RevenueSection from '../components/analytics/sections/RevenueSection';
import OperationsSection from '../components/analytics/sections/OperationsSection';
import QualitySection from '../components/analytics/sections/QualitySection';
import GeographySection from '../components/analytics/sections/GeographySection';
import useAnalytics from '../hooks/useAnalytics';

const SECTIONS = [
  { label: 'Growth', Component: GrowthSection, dataKey: 'growth' },
  { label: 'Marketplace', Component: MarketplaceSection, dataKey: 'marketplace' },
  { label: 'Revenue', Component: RevenueSection, dataKey: 'revenue' },
  { label: 'Operations', Component: OperationsSection, dataKey: 'operations' },
  { label: 'Quality', Component: QualitySection, dataKey: 'quality' },
  { label: 'Geography', Component: GeographySection, dataKey: 'geography' },
];

function ExportButtons() {
  return (
    <Stack direction="row" spacing={1.5}>
      <Tooltip title="CSV export is not available in this preview">
        <span>
          <Button variant="outlined" size="small" startIcon={<FileDownloadOutlinedIcon />} disabled>
            Export CSV
          </Button>
        </span>
      </Tooltip>
      <Tooltip title="PDF export is not available in this preview">
        <span>
          <Button variant="outlined" size="small" startIcon={<PictureAsPdfOutlinedIcon />} disabled>
            Export PDF
          </Button>
        </span>
      </Tooltip>
    </Stack>
  );
}

function Analytics() {
  const { range, setRange, ...sectionData } = useAnalytics();
  const [activeTab, setActiveTab] = useState(0);

  const ActiveSection = SECTIONS[activeTab];

  return (
    <>
      <PageHeader title="Analytics & Insights" breadcrumbs={[{ label: 'Analytics & Insights' }]} action={<ExportButtons />} />

      <Card elevation={0} sx={{ mb: 3 }}>
        <CardContent>
          <AnalyticsRangeFilter value={range} onChange={setRange} />
        </CardContent>
      </Card>

      <Box sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={activeTab} onChange={(_, value) => setActiveTab(value)} variant="scrollable" scrollButtons="auto">
          {SECTIONS.map((section) => (
            <Tab key={section.label} label={section.label} />
          ))}
        </Tabs>
      </Box>

      <ActiveSection.Component data={sectionData[ActiveSection.dataKey]} />
    </>
  );
}

export default Analytics;
