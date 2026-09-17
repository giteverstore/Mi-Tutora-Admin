import { useMemo, useState } from 'react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import TodayOutlinedIcon from '@mui/icons-material/TodayOutlined';
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined';

import PageHeader from '../components/common/PageHeader';
import DashboardStatCard from '../components/dashboard/DashboardStatCard';
import SearchToolbar from '../components/management/SearchToolbar';
import FilterBar from '../components/management/FilterBar';
import EntityTable from '../components/management/EntityTable';
import EntityDetailsDrawer from '../components/management/EntityDetailsDrawer';
import ConfirmationDialog from '../components/management/ConfirmationDialog';
import StatusChip from '../components/management/StatusChip';

import VerificationRowActions from '../components/verification/VerificationRowActions';
import { verificationTableColumns, getInitials } from '../components/verification/verificationTableColumns';
import { getVerificationFilters } from '../components/verification/verificationFilterConfig';
import { VERIFICATION_ACTION_COPY } from '../components/verification/verificationActionCopy';
import { CASE_STATUS_KEY } from '../components/verification/verificationStatusMap';
import VerificationProfileTab from '../components/verification/details/VerificationProfileTab';
import VerificationCompletionTab from '../components/verification/details/VerificationCompletionTab';
import VerificationDocumentsTab from '../components/verification/details/VerificationDocumentsTab';
import VerificationDecisionTab from '../components/verification/details/VerificationDecisionTab';
import VerificationNotesTab from '../components/verification/details/VerificationNotesTab';
import VerificationTimelineTab from '../components/verification/details/VerificationTimelineTab';
import useVerificationQueue from '../hooks/useVerificationQueue';
import { useTablePagination } from '../hooks/useTablePagination';

const VERIFICATION_FILTERS = getVerificationFilters();

function Verification() {
  const {
    cases,
    filteredCases,
    summary,
    loading,
    error,
    setSearchTerm,
    filters,
    setFilter,
    clearFilters,
    markViewed,
    approveCase,
    rejectCase,
    requestReupload,
    addNote,
    getDocumentUrl,
  } = useVerificationQueue();

  const [selectedId, setSelectedId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [rowAction, setRowAction] = useState(null);
  const [rowActionReason, setRowActionReason] = useState('');

  const selectedItem = useMemo(() => cases.find((item) => item.id === selectedId) ?? null, [cases, selectedId]);

  const { pageRows, paginationConfig } = useTablePagination(filteredCases);

  const summaryCards = [
    { id: 'pending',      label: 'Pending Verification', value: summary.pending,      icon: HourglassEmptyOutlinedIcon, color: 'warning' },
    { id: 'approved',     label: 'Approved',             value: summary.approved,     icon: CheckCircleOutlinedIcon,    color: 'success' },
    { id: 'rejected',     label: 'Rejected',             value: summary.rejected,     icon: BlockOutlinedIcon,          color: 'error'   },
    { id: 'reupload',     label: 'Needs Re-upload',      value: summary.needsReupload,icon: UploadFileOutlinedIcon,     color: 'info'    },
    { id: 'verifiedToday',label: 'Verified Today',       value: summary.verifiedToday,icon: TodayOutlinedIcon,          color: 'success' },
  ];

  const handleReview = (item) => {
    setSelectedId(item.id);
    setDrawerOpen(true);
    markViewed(item.id);
  };

  const handleRowActionClose = () => {
    setRowAction(null);
    setRowActionReason('');
  };

  const handleConfirmRowAction = async () => {
    if (!rowAction) return;
    const { type, item } = rowAction;
    if (type === 'approved') await approveCase(item.id);
    if (type === 'rejected') await rejectCase(item.id, rowActionReason);
    if (type === 'needs_reupload') await requestReupload(item.id, rowActionReason);
    handleRowActionClose();
  };

  const activeRowActionConfig = rowAction ? VERIFICATION_ACTION_COPY[rowAction.type] : null;
  const rowActionNeedsReason = rowAction?.type === 'rejected' || rowAction?.type === 'needs_reupload';

  const detailTabs = selectedItem
    ? [
        { label: 'Profile',            content: <VerificationProfileTab item={selectedItem} /> },
        { label: 'Profile Completion', content: <VerificationCompletionTab item={selectedItem} /> },
        { label: 'Documents',          content: <VerificationDocumentsTab item={selectedItem} onGetUrl={getDocumentUrl} /> },
        {
          label: 'Verification',
          content: (
            <VerificationDecisionTab
              item={selectedItem}
              onApprove={(item) => approveCase(item.id)}
              onReject={(item, reason) => rejectCase(item.id, reason)}
              onRequestReupload={(item, reason) => requestReupload(item.id, reason)}
            />
          ),
        },
        { label: 'Internal Notes', content: <VerificationNotesTab item={selectedItem} onAddNote={addNote} /> },
        { label: 'Timeline',       content: <VerificationTimelineTab item={selectedItem} /> },
      ]
    : [];

  return (
    <>
      <PageHeader title="Verification" breadcrumbs={[{ label: 'Verification' }]} />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load verification queue: {error.message ?? String(error)}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 3 }}>
        {summaryCards.map((card) => (
          <Grid key={card.id} size={{ xs: 12, sm: 6, md: 4, lg: 'auto' }} sx={{ flexGrow: 1 }}>
            <DashboardStatCard icon={card.icon} label={card.label} value={String(card.value)} color={card.color} />
          </Grid>
        ))}
      </Grid>

      <Card elevation={0} sx={{ mb: 3 }}>
        <CardContent>
          <Stack spacing={2}>
            <SearchToolbar placeholder="Search by tutor name, tutor ID, or email" onSearch={setSearchTerm} />
            <FilterBar filters={VERIFICATION_FILTERS} values={filters} onChange={setFilter} onClearAll={clearFilters} />
          </Stack>
        </CardContent>
      </Card>

      <EntityTable
        columns={verificationTableColumns}
        rows={pageRows}
        paginationConfig={paginationConfig}
        loading={loading}
        onRowClick={handleReview}
        renderRowActions={(item) => (
          <VerificationRowActions
            item={item}
            onReview={handleReview}
            onRequestApprove={(i) => setRowAction({ type: 'approved', item: i })}
            onRequestReject={(i) => { setRowActionReason(''); setRowAction({ type: 'rejected', item: i }); }}
            onRequestReupload={(i) => { setRowActionReason(''); setRowAction({ type: 'needs_reupload', item: i }); }}
          />
        )}
        emptyState={{
          icon: SearchOffOutlinedIcon,
          title: 'No verification cases match your search',
          description: 'Try adjusting your search term or filters.',
        }}
      />

      <EntityDetailsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedItem?.tutorName}
        subtitle={selectedItem?.tutorId}
        avatarText={selectedItem ? getInitials(selectedItem.tutorName) : ''}
        headerExtra={selectedItem && <StatusChip status={CASE_STATUS_KEY[selectedItem.status]} />}
        tabs={detailTabs}
      />

      <ConfirmationDialog
        open={Boolean(rowAction)}
        onClose={handleRowActionClose}
        onConfirm={handleConfirmRowAction}
        title={activeRowActionConfig?.title}
        description={activeRowActionConfig?.description}
        confirmLabel={activeRowActionConfig?.confirmLabel}
        confirmColor={activeRowActionConfig?.confirmColor ?? 'primary'}
      >
        {rowActionNeedsReason && (
          <TextField
            fullWidth
            size="small"
            sx={{ mt: 2 }}
            label="Reason *"
            placeholder="Enter reason…"
            value={rowActionReason}
            onChange={(e) => setRowActionReason(e.target.value)}
          />
        )}
      </ConfirmationDialog>
    </>
  );
}

export default Verification;
