import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import PageHeader from '../components/common/PageHeader';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';

/**
 * Stub — deep link into Trust & Verification Center for a specific tutor.
 * Route: /verification/:id
 * Future: render the VerificationDecisionTab + VerificationProfileTab inline.
 */
function VerificationDetailPage() {
  const { id } = useParams();
  const { addItem } = useRecentlyViewed();

  useEffect(() => {
    addItem({ id, type: 'verification', label: `Verification ${id}`, sublabel: 'Pending review', url: `/verification/${id}` });
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <PageHeader
        title="Verification Detail"
        breadcrumbs={[
          { label: 'Verification', path: '/verification' },
          { label: id },
        ]}
      />
      <Box sx={{ mt: 2 }}>
        <Alert severity="info">
          Verification detail page is under construction. Tutor ID: <strong>{id}</strong>
        </Alert>
      </Box>
    </>
  );
}

export default VerificationDetailPage;
