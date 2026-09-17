import { useMemo, useState } from 'react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import TextField from '@mui/material/TextField';
import FamilyRestroomOutlinedIcon from '@mui/icons-material/FamilyRestroomOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import ReportOutlinedIcon from '@mui/icons-material/ReportOutlined';
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined';

import PageHeader from '../components/common/PageHeader';
import DashboardStatCard from '../components/dashboard/DashboardStatCard';
import SearchToolbar from '../components/management/SearchToolbar';
import FilterBar from '../components/management/FilterBar';
import EntityTable from '../components/management/EntityTable';
import EntityDetailsDrawer from '../components/management/EntityDetailsDrawer';
import ConfirmationDialog from '../components/management/ConfirmationDialog';
import StatusChip from '../components/management/StatusChip';

import FamilyRowActions from '../components/families/FamilyRowActions';
import { familyTableColumns, getInitials } from '../components/families/familyTableColumns';
import { getFamilyFilters } from '../components/families/familyFilterConfig';
import { FAMILY_ACTION_COPY } from '../components/families/familyActionCopy';
import FamilyProfileTab from '../components/families/details/FamilyProfileTab';
import FamilyStudentsTab from '../components/families/details/FamilyStudentsTab';
import FamilyTuitionRequestsTab from '../components/families/details/FamilyTuitionRequestsTab';
import FamilyApplicationsTab from '../components/families/details/FamilyApplicationsTab';
import FamilyReportsTab from '../components/families/details/FamilyReportsTab';
import FamilyAccountTab from '../components/families/details/FamilyAccountTab';
import useFamilies from '../hooks/useFamilies';
import { useTablePagination } from '../hooks/useTablePagination';

const FAMILY_FILTERS = getFamilyFilters();

function Families() {
  const {
    families,
    filteredFamilies,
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
  } = useFamilies();

  const [selectedId, setSelectedId]     = useState(null);
  const [drawerOpen, setDrawerOpen]     = useState(false);
  const [rowAction, setRowAction]       = useState(null); // { type, family }
  const [suspendReason, setSuspendReason] = useState('');

  const selectedFamily = useMemo(
    () => families.find((f) => f.id === selectedId) ?? null,
    [families, selectedId],
  );

  const { pageRows, paginationConfig } = useTablePagination(filteredFamilies);

  const summaryCards = [
    { id: 'totalFamilies',        label: 'Total Families',        value: summary.totalFamilies,        icon: FamilyRestroomOutlinedIcon, color: 'primary' },
    { id: 'activeFamilies',       label: 'Active Families',       value: summary.activeFamilies,       icon: CheckCircleOutlinedIcon,    color: 'success' },
    { id: 'totalStudents',        label: 'Total Students',        value: summary.totalStudents,        icon: GroupsOutlinedIcon,         color: 'info' },
    { id: 'activeTuitionRequests',label: 'Active Requests',       value: summary.activeTuitionRequests,icon: AssignmentOutlinedIcon,     color: 'warning' },
    { id: 'reportedFamilies',     label: 'Reported Families',     value: summary.reportedFamilies,     icon: ReportOutlinedIcon,         color: 'error' },
  ];

  const handleView = (family) => {
    setSelectedId(family.id);
    setDrawerOpen(true);
  };

  const handleConfirmRowAction = async () => {
    if (!rowAction) return;
    if (rowAction.type === 'suspend')    await suspend(rowAction.family.id, suspendReason);
    if (rowAction.type === 'reactivate') await reactivate(rowAction.family.id);
    if (rowAction.type === 'terminate')  await terminate(rowAction.family.id);
    setRowAction(null);
    setSuspendReason('');
  };

  const handleCloseRowAction = () => {
    setRowAction(null);
    setSuspendReason('');
  };

  const activeRowActionConfig = rowAction ? FAMILY_ACTION_COPY[rowAction.type] : null;

  const detailTabs = selectedFamily
    ? [
        { label: 'Profile',           content: <FamilyProfileTab family={selectedFamily} /> },
        { label: 'Students',          content: <FamilyStudentsTab parentId={selectedFamily.id} /> },
        { label: 'Tuition Requests',  content: <FamilyTuitionRequestsTab parentId={selectedFamily.id} /> },
        { label: 'Applications',      content: <FamilyApplicationsTab parentId={selectedFamily.id} /> },
        { label: 'Reports',           content: <FamilyReportsTab parentId={selectedFamily.id} /> },
        {
          label: 'Account',
          content: (
            <FamilyAccountTab
              family={selectedFamily}
              onSuspend={(f, reason) => suspend(f.id, reason)}
              onReactivate={(f) => reactivate(f.id)}
              onTerminate={(f) => terminate(f.id)}
            />
          ),
        },
      ]
    : [];

  return (
    <>
      <PageHeader title="Family Management" breadcrumbs={[{ label: 'Family Management' }]} />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load families: {error.message ?? String(error)}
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
            <SearchToolbar
              placeholder="Search by parent name, parent ID, phone, email or city"
              onSearch={setSearchTerm}
            />
            <FilterBar filters={FAMILY_FILTERS} values={filters} onChange={setFilter} onClearAll={clearFilters} />
          </Stack>
        </CardContent>
      </Card>

      <EntityTable
        columns={familyTableColumns}
        rows={pageRows}
        paginationConfig={paginationConfig}
        loading={loading}
        onRowClick={handleView}
        renderRowActions={(family) => (
          <FamilyRowActions
            family={family}
            onView={handleView}
            onRequestSuspend={(f) => setRowAction({ type: 'suspend', family: f })}
            onRequestReactivate={(f) => setRowAction({ type: 'reactivate', family: f })}
            onRequestTerminate={(f) => setRowAction({ type: 'terminate', family: f })}
          />
        )}
        emptyState={
          families.length === 0
            ? { title: 'No families yet', description: 'Families who register on the platform will appear here.' }
            : {
                icon: SearchOffOutlinedIcon,
                title: 'No families match your search',
                description: 'Try adjusting your search term or filters.',
              }
        }
      />

      <EntityDetailsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedFamily?.name || '—'}
        subtitle={selectedFamily?.platformUserId}
        avatarText={selectedFamily ? getInitials(selectedFamily.name) : ''}
        detailUrl={selectedFamily ? `/families/${selectedFamily.id}` : undefined}
        headerExtra={selectedFamily && <StatusChip status={selectedFamily.accountStatus} />}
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
            placeholder="Required — stored on the family record"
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

export default Families;
