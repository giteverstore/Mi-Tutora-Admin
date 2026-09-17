import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import TextField from '@mui/material/TextField';

import PageHeader from '../components/common/PageHeader';
import StatusChip from '../components/management/StatusChip';
import ConfirmationDialog from '../components/management/ConfirmationDialog';
import EntityHeader from '../components/entity/EntityHeader';
import EntityPageLayout from '../components/entity/EntityPageLayout';
import QuickActionPanel from '../components/entity/QuickActionPanel';

import { STUDENT_ACTION_COPY } from '../components/students/studentActionCopy';
import { getInitials } from '../components/students/studentTableColumns';
import StudentEditDialog from '../components/students/StudentEditDialog';
import StudentProfileTab from '../components/students/details/StudentProfileTab';
import StudentParentTab from '../components/students/details/StudentParentTab';
import StudentTutorTab from '../components/students/details/StudentTutorTab';
import StudentTuitionTab from '../components/students/details/StudentTuitionTab';
import StudentReportsTab from '../components/students/details/StudentReportsTab';
import StudentTimelineTab from '../components/students/details/StudentTimelineTab';
import StudentAccountTab from '../components/students/details/StudentAccountTab';

import PauseCircleOutlinedIcon from '@mui/icons-material/PauseCircleOutlined';
import PlayCircleOutlinedIcon from '@mui/icons-material/PlayCircleOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import FamilyRestroomOutlinedIcon from '@mui/icons-material/FamilyRestroomOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';

import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import { useStudentDetail } from '../hooks/useStudentDetail';

const TUITION_TAB_INDEX = 3;

function StudentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { student, loading, error, deactivate, reactivate, update } = useStudentDetail(id);
  const { addItem } = useRecentlyViewed();

  const [rowAction, setRowAction] = useState(null);
  const [reason, setReason] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  useEffect(() => {
    if (student) {
      addItem({
        id: student.id,
        type: 'student',
        label: student.name || 'Unnamed Student',
        sublabel: student.platformUserId,
        url: `/students/${student.id}`,
      });
    }
  }, [student?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleConfirm = async () => {
    if (!rowAction) return;
    if (rowAction === 'deactivate') await deactivate(reason);
    if (rowAction === 'reactivate') await reactivate();
    setRowAction(null);
    setReason('');
  };

  const handleClose = () => {
    setRowAction(null);
    setReason('');
  };

  const quickPrimary = student
    ? [
        student.accountStatus === 'active' && {
          label: 'Deactivate',
          icon: PauseCircleOutlinedIcon,
          color: 'warning',
          onClick: () => setRowAction('deactivate'),
        },
        student.accountStatus === 'inactive' && {
          label: 'Reactivate',
          icon: PlayCircleOutlinedIcon,
          color: 'success',
          onClick: () => setRowAction('reactivate'),
        },
      ].filter(Boolean)
    : [];

  const quickSecondary = student
    ? [
        { label: 'Edit Student', icon: EditOutlinedIcon, onClick: () => setEditOpen(true) },
        student.parentId && {
          label: 'View Parent',
          icon: FamilyRestroomOutlinedIcon,
          onClick: () => navigate(`/families/${student.parentId}`),
        },
        student.assignedTutorId && {
          label: 'View Tutor',
          icon: SchoolOutlinedIcon,
          onClick: () => navigate(`/tutors/${student.assignedTutorId}`),
        },
        student.activeTuitionRequest && {
          label: 'Open Tuition Request',
          icon: AssignmentOutlinedIcon,
          onClick: () => setActiveTabIndex(TUITION_TAB_INDEX),
        },
      ].filter(Boolean)
    : [];

  const tabs = student
    ? [
        { label: 'Overview', content: <StudentProfileTab student={student} /> },
        { label: 'Parent', content: <StudentParentTab parentId={student.parentId} /> },
        { label: 'Tutor', content: <StudentTutorTab studentId={student.id} /> },
        { label: 'Tuition', content: <StudentTuitionTab studentId={student.id} /> },
        { label: 'Reports', content: <StudentReportsTab studentId={student.id} /> },
        { label: 'Timeline', content: <StudentTimelineTab studentId={student.id} student={student} /> },
        {
          label: 'Account',
          content: (
            <StudentAccountTab
              student={student}
              onDeactivate={(r) => deactivate(r)}
              onReactivate={() => reactivate()}
              onEditClick={() => setEditOpen(true)}
            />
          ),
        },
      ]
    : [];

  const activeConfig = rowAction ? STUDENT_ACTION_COPY[rowAction] : null;

  return (
    <>
      <PageHeader
        title={student?.name ?? 'Student Detail'}
        breadcrumbs={[
          { label: 'Students', path: '/students' },
          { label: student?.name ?? id },
        ]}
      />

      <EntityPageLayout
        loading={loading}
        error={error}
        initialTabIndex={activeTabIndex}
        header={
          student && (
            <EntityHeader
              avatarText={getInitials(student.name)}
              name={student.name}
              platformId={student.platformUserId}
              statusChips={[
                <StatusChip key="status" status={student.accountStatus} />,
              ]}
              quickActions={
                <QuickActionPanel primary={quickPrimary} secondary={quickSecondary} />
              }
              backHref="/students"
              backLabel="All Students"
            />
          )
        }
        tabs={tabs}
      />

      <StudentEditDialog
        open={editOpen}
        student={student}
        onClose={() => setEditOpen(false)}
        onSave={(fields) => update(fields)}
      />

      <ConfirmationDialog
        open={Boolean(rowAction)}
        onClose={handleClose}
        onConfirm={handleConfirm}
        title={activeConfig?.title}
        description={activeConfig?.description}
        confirmLabel={activeConfig?.confirmLabel}
        confirmColor={activeConfig?.confirmColor ?? 'primary'}
      >
        {rowAction === 'deactivate' && (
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

export default StudentDetailPage;
