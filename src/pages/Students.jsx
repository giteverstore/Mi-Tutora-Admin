import { useMemo, useState } from 'react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import Groups2OutlinedIcon from '@mui/icons-material/Groups2Outlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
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

import StudentRowActions from '../components/students/StudentRowActions';
import { studentTableColumns, getInitials } from '../components/students/studentTableColumns';
import { getStudentFilters } from '../components/students/studentFilterConfig';
import { STUDENT_ACTION_COPY } from '../components/students/studentActionCopy';
import StudentProfileTab from '../components/students/details/StudentProfileTab';
import StudentParentTab from '../components/students/details/StudentParentTab';
import StudentTutorTab from '../components/students/details/StudentTutorTab';
import StudentTuitionTab from '../components/students/details/StudentTuitionTab';
import StudentReportsTab from '../components/students/details/StudentReportsTab';
import StudentAccountTab from '../components/students/details/StudentAccountTab';
import StudentEditDialog from '../components/students/StudentEditDialog';
import useStudents from '../hooks/useStudents';
import { useTablePagination } from '../hooks/useTablePagination';

const STUDENT_FILTERS = getStudentFilters();

function Students() {
  const {
    students,
    filteredStudents,
    summary,
    loading,
    error,
    setSearchTerm,
    filters,
    setFilter,
    clearFilters,
    deactivate,
    reactivate,
    update,
  } = useStudents();

  const [selectedId, setSelectedId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [rowAction, setRowAction] = useState(null); // { type, student }
  const [reason, setReason] = useState('');
  const [editingStudent, setEditingStudent] = useState(null);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedId) ?? null,
    [students, selectedId],
  );

  const { pageRows, paginationConfig } = useTablePagination(filteredStudents);

  const summaryCards = [
    { id: 'total', label: 'Total Students', value: summary.total, icon: Groups2OutlinedIcon, color: 'primary' },
    { id: 'active', label: 'Active', value: summary.active, icon: CheckCircleOutlinedIcon, color: 'success' },
    { id: 'assignedTutor', label: 'With Assigned Tutor', value: summary.assignedTutor, icon: SchoolOutlinedIcon, color: 'info' },
    { id: 'activeRequests', label: 'Active Tuition Requests', value: summary.activeRequests, icon: AssignmentOutlinedIcon, color: 'warning' },
    { id: 'inactive', label: 'Inactive', value: summary.inactive, icon: BlockOutlinedIcon, color: 'error' },
  ];

  const handleView = (student) => {
    setSelectedId(student.id);
    setDrawerOpen(true);
  };

  const handleConfirmRowAction = async () => {
    if (!rowAction) return;
    if (rowAction.type === 'deactivate') await deactivate(rowAction.student.id, reason);
    if (rowAction.type === 'reactivate') await reactivate(rowAction.student.id);
    setRowAction(null);
    setReason('');
  };

  const handleCloseRowAction = () => {
    setRowAction(null);
    setReason('');
  };

  const activeRowActionConfig = rowAction ? STUDENT_ACTION_COPY[rowAction.type] : null;

  const detailTabs = selectedStudent
    ? [
        { label: 'Overview', content: <StudentProfileTab student={selectedStudent} /> },
        { label: 'Parent', content: <StudentParentTab parentId={selectedStudent.parentId} /> },
        { label: 'Tutor', content: <StudentTutorTab studentId={selectedStudent.id} /> },
        { label: 'Tuition', content: <StudentTuitionTab studentId={selectedStudent.id} /> },
        { label: 'Reports', content: <StudentReportsTab studentId={selectedStudent.id} /> },
        {
          label: 'Account',
          content: (
            <StudentAccountTab
              student={selectedStudent}
              onDeactivate={(r) => deactivate(selectedStudent.id, r)}
              onReactivate={() => reactivate(selectedStudent.id)}
              onEditClick={() => setEditingStudent(selectedStudent)}
            />
          ),
        },
      ]
    : [];

  return (
    <>
      <PageHeader title="Students" breadcrumbs={[{ label: 'Students' }]} />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load students: {error.message ?? String(error)}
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
              placeholder="Search by student name, student ID, parent name or email"
              onSearch={setSearchTerm}
            />
            <FilterBar filters={STUDENT_FILTERS} values={filters} onChange={setFilter} onClearAll={clearFilters} />
          </Stack>
        </CardContent>
      </Card>

      <EntityTable
        columns={studentTableColumns}
        rows={pageRows}
        paginationConfig={paginationConfig}
        loading={loading}
        onRowClick={handleView}
        ariaLabel="Students table"
        renderRowActions={(student) => (
          <StudentRowActions
            student={student}
            onView={handleView}
            onRequestDeactivate={(s) => setRowAction({ type: 'deactivate', student: s })}
            onRequestReactivate={(s) => setRowAction({ type: 'reactivate', student: s })}
          />
        )}
        emptyState={
          students.length === 0
            ? { title: 'No students yet', description: 'Students registered on the platform will appear here.' }
            : {
                icon: SearchOffOutlinedIcon,
                title: 'No students match your search',
                description: 'Try adjusting your search term or filters.',
              }
        }
      />

      <EntityDetailsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedStudent?.name || '—'}
        subtitle={selectedStudent?.platformUserId}
        avatarText={selectedStudent ? getInitials(selectedStudent.name) : ''}
        detailUrl={selectedStudent ? `/students/${selectedStudent.id}` : undefined}
        headerExtra={selectedStudent && <StatusChip status={selectedStudent.accountStatus} />}
        tabs={detailTabs}
      />

      <StudentEditDialog
        open={Boolean(editingStudent)}
        student={editingStudent}
        onClose={() => setEditingStudent(null)}
        onSave={(fields) => update(editingStudent.id, fields)}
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
        {rowAction?.type === 'deactivate' && (
          <TextField
            autoFocus
            fullWidth
            multiline
            rows={2}
            label="Reason for deactivation"
            placeholder="Required — stored on the student record"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            sx={{ mt: 1.5 }}
            size="small"
          />
        )}
      </ConfirmationDialog>
    </>
  );
}

export default Students;
