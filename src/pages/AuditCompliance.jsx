import { useMemo, useState } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';

import PageHeader from '../components/common/PageHeader';
import SearchToolbar from '../components/management/SearchToolbar';
import FilterBar from '../components/management/FilterBar';
import EntityTable from '../components/management/EntityTable';
import EntityDetailsDrawer from '../components/management/EntityDetailsDrawer';

import AuditCategoryOverview from '../components/audit/AuditCategoryOverview';
import AuditDetailContent from '../components/audit/AuditDetailContent';
import { auditTableColumns } from '../components/audit/auditTableColumns';
import { getAuditFilters } from '../components/audit/auditFilterConfig';
import { useAudit } from '../hooks/useAudit';

const DEFAULT_ROWS_PER_PAGE = 25;

function AuditCompliance() {
  const {
    records,
    totalLoaded,
    loading,
    loadingMore,
    error,
    hasMore,
    filters,
    setFilter,
    clearFilters,
    adminOptions,
    loadUntilPage,
  } = useAudit();

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);
  const [selectedId, setSelectedId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const AUDIT_FILTERS = useMemo(() => getAuditFilters({ adminOptions }), [adminOptions]);

  const pageRows = records.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const selectedRecord = useMemo(() => records.find((r) => r.id === selectedId) ?? null, [records, selectedId]);

  const handleRowClick = (record) => {
    setSelectedId(record.id);
    setDrawerOpen(true);
  };

  const handlePageChange = async (newPage) => {
    await loadUntilPage(newPage, rowsPerPage);
    setPage(newPage);
  };

  const handleRowsPerPageChange = async (newRowsPerPage) => {
    setRowsPerPage(newRowsPerPage);
    setPage(0);
    await loadUntilPage(0, newRowsPerPage);
  };

  const handleDateChange = (key) => (event) => setFilter(key, event.target.value);

  // Unknown-total pagination: while more raw pages may still exist upstream,
  // report one page beyond what's loaded so EntityTable's "next" stays
  // enabled; once the log is exhausted, report the true, final count.
  const reportedTotal = hasMore ? Math.max(records.length, (page + 1) * rowsPerPage) + rowsPerPage : records.length;

  return (
    <>
      <PageHeader
        title="Audit & Compliance Center"
        breadcrumbs={[{ label: 'Audit & Compliance' }]}
        action={
          <Tooltip title="Coming Soon">
            <span>
              <Button variant="outlined" startIcon={<FileDownloadOutlinedIcon />} disabled>
                Export
              </Button>
            </span>
          </Tooltip>
        }
      />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load audit records: {error.message ?? String(error)}
        </Alert>
      )}

      <AuditCategoryOverview records={records} loading={loading} />

      <Card elevation={0} sx={{ mb: 3 }}>
        <CardContent>
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Start Date"
                type="date"
                size="small"
                value={filters.startDate}
                onChange={handleDateChange('startDate')}
                slotProps={{ inputLabel: { shrink: true } }}
                fullWidth
              />
              <TextField
                label="End Date"
                type="date"
                size="small"
                value={filters.endDate}
                onChange={handleDateChange('endDate')}
                slotProps={{ inputLabel: { shrink: true } }}
                fullWidth
              />
            </Stack>
            <SearchToolbar
              placeholder="Search by description, entity name, or admin email"
              onSearch={(term) => setFilter('keyword', term)}
            />
            <FilterBar filters={AUDIT_FILTERS} values={filters} onChange={setFilter} onClearAll={clearFilters} />
          </Stack>
        </CardContent>
      </Card>

      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
        {totalLoaded} record{totalLoaded === 1 ? '' : 's'} loaded{hasMore ? ' — more available' : ''}
        {loadingMore ? ' · loading more…' : ''}
      </Typography>

      <EntityTable
        columns={auditTableColumns}
        rows={pageRows}
        loading={loading}
        onRowClick={handleRowClick}
        ariaLabel="Audit log"
        paginationConfig={{
          page,
          rowsPerPage,
          total: reportedTotal,
          onPageChange: handlePageChange,
          onRowsPerPageChange: handleRowsPerPageChange,
        }}
        emptyState={{
          icon: SearchOffOutlinedIcon,
          title: 'No audit records match your filters',
          description: 'Try adjusting your search term, date range, or filters.',
        }}
      />

      <EntityDetailsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedRecord?.actionLabel}
        subtitle={selectedRecord?.entityName}
        avatarText={
          selectedRecord?.actionLabel
            ? selectedRecord.actionLabel.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
            : '?'
        }
        tabs={[{ label: 'Details', content: <AuditDetailContent record={selectedRecord} /> }]}
      />
    </>
  );
}

export default AuditCompliance;
