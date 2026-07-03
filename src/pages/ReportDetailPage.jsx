import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import PageHeader from '../components/common/PageHeader';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';

/**
 * Stub — will be wired to ReportsRepository when Reports Operations Center is built.
 * Route: /reports/:id
 */
function ReportDetailPage() {
  const { id } = useParams();
  const { addItem } = useRecentlyViewed();

  useEffect(() => {
    addItem({ id, type: 'report', label: `Report ${id}`, sublabel: 'Under review', url: `/reports/${id}` });
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <PageHeader
        title="Report Detail"
        breadcrumbs={[
          { label: 'Reports', path: '/reports' },
          { label: id },
        ]}
      />
      <Box sx={{ mt: 2 }}>
        <Alert severity="info">
          Report detail page is under construction. Report ID: <strong>{id}</strong>
        </Alert>
      </Box>
    </>
  );
}

export default ReportDetailPage;
