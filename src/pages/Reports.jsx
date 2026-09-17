import { useMemo, useState } from 'react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined';

import PageHeader from '../components/common/PageHeader';
import DashboardStatCard from '../components/dashboard/DashboardStatCard';
import SearchToolbar from '../components/management/SearchToolbar';
import FilterBar from '../components/management/FilterBar';
import EntityTable from '../components/management/EntityTable';
import EntityDetailsDrawer from '../components/management/EntityDetailsDrawer';
import ConfirmationDialog from '../components/management/ConfirmationDialog';
import StatusChip from '../components/management/StatusChip';

import ReportRowActions from '../components/reports/ReportRowActions';
import { reportTableColumns } from '../components/reports/reportTableColumns';
import { getReportFilters } from '../components/reports/reportFilterConfig';
import { REPORT_ACTION_COPY } from '../components/reports/reportActionCopy';
import { CASE_STATUS_KEY } from '../components/reports/reportStatusMap';
import ReportOverviewTab from '../components/reports/details/ReportOverviewTab';
import ReportComplaintTab from '../components/reports/details/ReportComplaintTab';
import ReportEvidenceTab from '../components/reports/details/ReportEvidenceTab';
import ReportReviewTab from '../components/reports/details/ReportReviewTab';
import ReportNotesTab from '../components/reports/details/ReportNotesTab';
import ReportTimelineTab from '../components/reports/details/ReportTimelineTab';
import ReportRefundTab from '../components/reports/details/ReportRefundTab';
import useReports from '../hooks/useReports';
import { useTablePagination } from '../hooks/useTablePagination';

const REPORT_FILTERS = getReportFilters();

function Reports() {
  const {
    reports,
    filteredReports,
    summary,
    loading,
    error,
    setSearchTerm,
    filters,
    setFilter,
    clearFilters,
    markViewed,
    assignToMe,
    markInProgress,
    resolveCase,
    rejectCase,
    escalateCase,
    addNote,
    getEvidenceUrl,
  } = useReports();

  const [selectedId, setSelectedId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [rowAction, setRowAction] = useState(null);
  const [rowActionReason, setRowActionReason] = useState('');

  const selectedItem = useMemo(() => reports.find((item) => item.id === selectedId) ?? null, [reports, selectedId]);

  const { pageRows, paginationConfig } = useTablePagination(filteredReports);

  const summaryCards = [
    { id: 'open',        label: 'Open Reports', value: summary.open,        icon: HourglassEmptyOutlinedIcon, color: 'warning' },
    { id: 'inProgress',  label: 'In Progress',  value: summary.inProgress,  icon: FactCheckOutlinedIcon,      color: 'info'    },
    { id: 'resolved',    label: 'Resolved',      value: summary.resolved,    icon: CheckCircleOutlinedIcon,    color: 'success' },
    { id: 'rejected',    label: 'Rejected',      value: summary.rejected,    icon: BlockOutlinedIcon,          color: 'error'   },
    { id: 'highPriority',label: 'High Priority', value: summary.highPriority,icon: ReportProblemOutlinedIcon,  color: 'error'   },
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
    if (type === 'assign_to_me') await assignToMe(item.id);
    if (type === 'resolved') await resolveCase(item.id, rowActionReason);
    if (type === 'rejected') await rejectCase(item.id, rowActionReason);
    handleRowActionClose();
  };

  const activeRowActionConfig = rowAction ? REPORT_ACTION_COPY[rowAction.type] : null;
  const rowActionNeedsReason = activeRowActionConfig?.needsReason ?? false;

  const detailTabs = selectedItem
    ? [
        { label: 'Overview', content: <ReportOverviewTab item={selectedItem} /> },
        { label: 'Complaint', content: <ReportComplaintTab item={selectedItem} /> },
        { label: 'Evidence', content: <ReportEvidenceTab item={selectedItem} onGetUrl={getEvidenceUrl} /> },
        {
          label: 'Review',
          content: (
            <ReportReviewTab
              item={selectedItem}
              onAssignToMe={(i) => assignToMe(i.id)}
              onMarkInProgress={(i) => markInProgress(i.id)}
              onResolve={(i, notes) => resolveCase(i.id, notes)}
              onReject={(i, reason) => rejectCase(i.id, reason)}
              onEscalate={(i, reason) => escalateCase(i.id, reason)}
            />
          ),
        },
        { label: 'Internal Notes', content: <ReportNotesTab item={selectedItem} onAddNote={addNote} /> },
        { label: 'Timeline', content: <ReportTimelineTab item={selectedItem} /> },
        { label: 'Refund', content: <ReportRefundTab item={selectedItem} /> },
      ]
    : [];

  return (
    <>
      <PageHeader title="Reports" breadcrumbs={[{ label: 'Reports' }]} />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load reports: {error.message ?? String(error)}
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
            <SearchToolbar placeholder="Search by report ID, tutor UID, or parent UID" onSearch={setSearchTerm} />
            <FilterBar filters={REPORT_FILTERS} values={filters} onChange={setFilter} onClearAll={clearFilters} />
          </Stack>
        </CardContent>
      </Card>

      <EntityTable
        columns={reportTableColumns}
        rows={pageRows}
        paginationConfig={paginationConfig}
        loading={loading}
        onRowClick={handleReview}
        renderRowActions={(item) => (
          <ReportRowActions
            item={item}
            onReview={handleReview}
            onRequestAssign={(i) => { setRowActionReason(''); setRowAction({ type: 'assign_to_me', item: i }); }}
            onRequestResolve={(i) => { setRowActionReason(''); setRowAction({ type: 'resolved', item: i }); }}
            onRequestReject={(i) => { setRowActionReason(''); setRowAction({ type: 'rejected', item: i }); }}
          />
        )}
        emptyState={
          reports.length === 0
            ? { title: 'No reports yet', description: 'Reports filed by tutors will appear here once submitted.' }
            : {
                icon: SearchOffOutlinedIcon,
                title: 'No reports match your search',
                description: 'Try adjusting your search term or filters.',
              }
        }
      />

      <EntityDetailsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedItem?.trackingId}
        subtitle={selectedItem ? `${selectedItem.category} · ${selectedItem.tutorId ? selectedItem.tutorId.slice(0, 8) + '…' : '—'}` : ''}
        avatarText={selectedItem ? selectedItem.category[0] : ''}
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
            label={activeRowActionConfig?.reasonLabel ?? 'Notes *'}
            placeholder={activeRowActionConfig?.reasonPlaceholder ?? 'Enter notes...'}
            value={rowActionReason}
            onChange={(e) => setRowActionReason(e.target.value)}
            multiline
            minRows={2}
          />
        )}
      </ConfirmationDialog>
    </>
  );
}

export default Reports;
