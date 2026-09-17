import { useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Button from '@mui/material/Button';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import LocationCityOutlinedIcon from '@mui/icons-material/LocationCityOutlined';
import WorkOutlinedIcon from '@mui/icons-material/WorkOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import { useNavigate } from 'react-router-dom';
import { FamilyRepository } from '../../../repositories/familyRepository';
import InfoRow from '../../common/InfoRow';
import StatusChip from '../../management/StatusChip';
import EmptyState from '../../management/EmptyState';

/**
 * Reuses FamilyRepository directly (the same repository the Family
 * Operations Center itself is built on) rather than duplicating a parent
 * profile fetch — this tab is just a summary view into that same data.
 */
function StudentParentTab({ parentId }) {
  const navigate = useNavigate();
  const [family, setFamily] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!parentId) { setLoading(false); return; }
    let cancelled = false;
    setLoading(true);
    setError(null);
    FamilyRepository.getById(parentId)
      .then((data) => { if (!cancelled) { setFamily(data); setLoading(false); } })
      .catch((err) => { if (!cancelled) { setError(err); setLoading(false); } });
    return () => { cancelled = true; };
  }, [parentId]);

  if (!parentId) {
    return <EmptyState title="No parent linked" description="This student has no linked parent account." />;
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">Failed to load parent: {error.message ?? String(error)}</Alert>;
  }

  if (!family) {
    return <EmptyState title="Parent not found" description="The linked parent account could not be found." />;
  }

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={700}>{family.name || 'Unnamed Parent'}</Typography>
          <StatusChip status={family.accountStatus} />
        </Stack>
        <Button
          size="small"
          variant="outlined"
          endIcon={<OpenInNewOutlinedIcon fontSize="small" />}
          onClick={() => navigate(`/families/${family.id}`)}
        >
          Open in Family Operations
        </Button>
      </Stack>

      <Stack spacing={2}>
        <InfoRow icon={EmailOutlinedIcon} label="Email" value={family.email || '—'} />
        <InfoRow icon={PhoneOutlinedIcon} label="Phone" value={family.phone || '—'} />
        <InfoRow icon={LocationCityOutlinedIcon} label="City" value={family.city || '—'} />
        <InfoRow icon={WorkOutlinedIcon} label="Occupation" value={family.occupation || '—'} />
      </Stack>
    </Stack>
  );
}

export default StudentParentTab;
