import { useState, useEffect } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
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
      <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}>
        <CircularProgress />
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
          sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
        >
          {tabs.map((tab) => (
            <Tab key={tab.label} label={tab.label} />
          ))}
        </Tabs>
        {tabs[activeTab]?.content}
      </Box>
    </Box>
  );
}

export default EntityPageLayout;
