import { useState, useEffect } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

/**
 * Full-page layout for entity detail pages.
 * Mirrors the tab UX of EntityDetailsDrawer but rendered as a page.
 *
 * Props:
 *   header          ReactNode — EntityHeader
 *   tabs            [{ label, content }]
 *   loading         boolean
 *   error           Error | null
 *   initialTabIndex number (default 0)
 */
function EntityPageLayout({ header, tabs = [], loading = false, error = null, initialTabIndex = 0 }) {
  const [activeTab, setActiveTab] = useState(initialTabIndex);

  useEffect(() => {
    setActiveTab(initialTabIndex);
  }, [initialTabIndex]);

  if (loading) {
    return (
      <Box role="status" aria-live="polite" aria-label="Loading entity details">
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 3 }}>
          <Skeleton variant="circular" width={64} height={64} />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="35%" height={32} />
            <Skeleton variant="text" width="20%" height={20} />
          </Box>
        </Stack>
        <Skeleton variant="rectangular" height={40} sx={{ mb: 3, borderRadius: 1 }} />
        <Stack spacing={1.5}>
          <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 1 }} />
          <Skeleton variant="rectangular" height={180} sx={{ borderRadius: 1 }} />
        </Stack>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error.message ?? String(error)}
      </Alert>
    );
  }

  return (
    <Box>
      {header}

      <Box sx={{ mt: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(_, value) => setActiveTab(value)}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Entity detail sections"
          sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
        >
          {tabs.map((tab, index) => (
            <Tab
              key={tab.label}
              label={tab.label}
              id={`entity-page-tab-${index}`}
              aria-controls={`entity-page-tabpanel-${index}`}
            />
          ))}
        </Tabs>
        <Box
          role="tabpanel"
          id={`entity-page-tabpanel-${activeTab}`}
          aria-labelledby={`entity-page-tab-${activeTab}`}
        >
          {tabs[activeTab]?.content}
        </Box>
      </Box>
    </Box>
  );
}

export default EntityPageLayout;
