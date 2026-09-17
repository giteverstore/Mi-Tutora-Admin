import { useMemo, useState } from 'react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import TextField from '@mui/material/TextField';
import Groups2OutlinedIcon from '@mui/icons-material/Groups2Outlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined';

import PageHeader from '../components/common/PageHeader';
import DashboardStatCard from '../components/dashboard/DashboardStatCard';
import SearchToolbar from '../components/management/SearchToolbar';
import FilterBar from '../components/management/FilterBar';
import EntityTable from '../components/management/EntityTable';
import EntityDetailsDrawer from '../components/management/EntityDetailsDrawer';
import ConfirmationDialog from '../components/management/ConfirmationDialog';
import StatusChip from '../components/management/StatusChip';

import TutorRowActions from '../components/tutors/TutorRowActions';
import { tutorTableColumns, getInitials } from '../components/tutors/tutorTableColumns';
import { getTutorFilters } from '../components/tutors/tutorFilterConfig';
import { TUTOR_ACTION_COPY } from '../components/tutors/tutorActionCopy';
import { VERIFICATION_STATUS_KEY, ACCOUNT_STATUS_KEY } from '../components/tutors/tutorStatusMap';
import TutorProfileTab from '../components/tutors/details/TutorProfileTab';
import TutorTeachingTab from '../components/tutors/details/TutorTeachingTab';
import TutorVerificationTab from '../components/tutors/details/TutorVerificationTab';
import TutorPerformanceTab from '../components/tutors/details/TutorPerformanceTab';
import TutorAccountTab from '../components/tutors/details/TutorAccountTab';
import TutorReportsTab from '../components/tutors/details/TutorReportsTab';
import TutorRatingsTab from '../components/tutors/details/TutorRatingsTab';
import TutorApplicationsTab from '../components/tutors/details/TutorApplicationsTab';
import useTutors from '../hooks/useTutors';
import { useTablePagination } from '../hooks/useTablePagination';

const TUTOR_FILTERS = getTutorFilters();

function Tutors() {
  const {
    tutors,
    filteredTutors,
    summary,
    loading,
    error,
    setSearchTerm,
    filters,
    setFilter,
    clearFilters,
    suspend,
    reactivate,
    terminate,
    resetVerification,
  } = useTutors();

  const [selectedTutorId, setSelectedTutorId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [rowAction, setRowAction] = useState(null); // { type, tutor }
  const [suspendReason, setSuspendReason] = useState('');

  const selectedTutor = useMemo(
    () => tutors.find((t) => t.id === selectedTutorId) ?? null,
    [tutors, selectedTutorId],
  );

  const { pageRows, paginationConfig } = useTablePagination(filteredTutors);

  const summaryCards = [
    { id: 'total', label: 'Total Tutors', value: summary.total, icon: Groups2OutlinedIcon, color: 'primary' },
    { id: 'verified', label: 'Verified', value: summary.verified, icon: VerifiedOutlinedIcon, color: 'success' },
    { id: 'premium', label: 'Premium', value: summary.premium, icon: WorkspacePremiumOutlinedIcon, color: 'secondary' },
    { id: 'pending', label: 'Pending Verification', value: summary.pendingVerification, icon: HourglassEmptyOutlinedIcon, color: 'warning' },
    { id: 'suspended', label: 'Suspended', value: summary.suspended, icon: BlockOutlinedIcon, color: 'error' },
  ];

  const handleView = (tutor) => {
    setSelectedTutorId(tutor.id);
    setDrawerOpen(true);
  };

  const handleConfirmRowAction = () => {
    if (!rowAction) return;
    if (rowAction.type === 'suspend') suspend(rowAction.tutor.id, suspendReason);
    else if (rowAction.type === 'terminate') terminate(rowAction.tutor.id);
    setRowAction(null);
    setSuspendReason('');
  };

  const handleCloseRowAction = () => {
    setRowAction(null);
    setSuspendReason('');
  };

  const activeRowActionConfig = rowAction ? TUTOR_ACTION_COPY[rowAction.type] : null;

  const detailTabs = selectedTutor
    ? [
        {
          label: 'Overview',
          content: <TutorProfileTab tutor={selectedTutor} />,
        },
        {
          label: 'Teaching',
          content: <TutorTeachingTab tutor={selectedTutor} />,
        },
        {
          label: 'Verification',
          content: <TutorVerificationTab tutor={selectedTutor} />,
        },
        {
          label: 'Performance',
          content: <TutorPerformanceTab tutor={selectedTutor} />,
        },
        {
          label: 'Reports',
          content: <TutorReportsTab tutorId={selectedTutor.id} />,
        },
        {
          label: 'Ratings',
          content: <TutorRatingsTab tutorId={selectedTutor.id} />,
        },
        {
          label: 'Applications',
          content: <TutorApplicationsTab tutorId={selectedTutor.id} />,
        },
        {
          label: 'Account',
          content: (
            <TutorAccountTab
              tutor={selectedTutor}
              onSuspend={(t, reason) => suspend(t.id, reason)}
              onReactivate={(t) => reactivate(t.id)}
              onTerminate={(t) => terminate(t.id)}
              onResetVerification={(t) => resetVerification(t.id)}
            />
          ),
        },
      ]
    : [];

  return (
    <>
      <PageHeader title="Tutors" breadcrumbs={[{ label: 'Tutors' }]} />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load tutors: {error.message ?? String(error)}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 3 }}>
        {summaryCards.map((card) => (
          <Grid key={card.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <DashboardStatCard icon={card.icon} label={card.label} value={String(card.value)} color={card.color} />
          </Grid>
        ))}
      </Grid>

      <Card elevation={0} sx={{ mb: 3 }}>
        <CardContent>
          <Stack spacing={2}>
            <SearchToolbar placeholder="Search by name, tutor ID, email, phone or city" onSearch={setSearchTerm} />
            <FilterBar filters={TUTOR_FILTERS} values={filters} onChange={setFilter} onClearAll={clearFilters} />
          </Stack>
        </CardContent>
      </Card>

      <EntityTable
        columns={tutorTableColumns}
        rows={pageRows}
        paginationConfig={paginationConfig}
        loading={loading}
        onRowClick={handleView}
        renderRowActions={(tutor) => (
          <TutorRowActions
            tutor={tutor}
            onView={handleView}
            onSuspend={(t) => setRowAction({ type: 'suspend', tutor: t })}
            onTerminate={(t) => setRowAction({ type: 'terminate', tutor: t })}
            onReactivate={(t) => reactivate(t.id)}
            onResetVerification={(t) => resetVerification(t.id)}
          />
        )}
        emptyState={
          tutors.length === 0
            ? { title: 'No tutors yet', description: 'Tutors who register on the platform will appear here.' }
            : {
                icon: SearchOffOutlinedIcon,
                title: 'No tutors match your search',
                description: 'Try adjusting your search term or filters.',
              }
        }
      />

      <EntityDetailsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedTutor?.name || '—'}
        subtitle={selectedTutor?.platformUserId}
        avatarText={selectedTutor ? getInitials(selectedTutor.name) : ''}
        detailUrl={selectedTutor ? `/tutors/${selectedTutor.id}` : undefined}
        headerExtra={
          selectedTutor && (
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 0.5 }}>
              <StatusChip status={VERIFICATION_STATUS_KEY[selectedTutor.verificationStatus] ?? 'notSubmitted'} />
              <StatusChip status={ACCOUNT_STATUS_KEY[selectedTutor.accountStatus] ?? 'active'} />
            </Stack>
          )
        }
        tabs={detailTabs}
      />

      <ConfirmationDialog
        open={Boolean(rowAction)}
        onClose={handleCloseRowAction}
        onConfirm={handleConfirmRowAction}
        title={activeRowActionConfig?.title}
        description={activeRowActionConfig?.description}
        confirmLabel={activeRowActionConfig?.confirmLabel}
        confirmColor={activeRowActionConfig?.confirmColor ?? 'primary'}
      >
        {rowAction?.type === 'suspend' && (
          <TextField
            autoFocus
            fullWidth
            multiline
            rows={2}
            label="Reason for suspension"
            placeholder="Required — stored on the tutor record"
            value={suspendReason}
            onChange={(e) => setSuspendReason(e.target.value)}
            sx={{ mt: 1.5 }}
            size="small"
          />
        )}
      </ConfirmationDialog>
    </>
  );
}

export default Tutors;
