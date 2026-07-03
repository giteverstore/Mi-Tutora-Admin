import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import TextField from '@mui/material/TextField';

import PageHeader from '../components/common/PageHeader';
import StatusChip from '../components/management/StatusChip';
import ConfirmationDialog from '../components/management/ConfirmationDialog';
import EntityHeader from '../components/entity/EntityHeader';
import EntityPageLayout from '../components/entity/EntityPageLayout';
import QuickActionPanel from '../components/entity/QuickActionPanel';

import { VERIFICATION_STATUS_KEY, ACCOUNT_STATUS_KEY } from '../components/tutors/tutorStatusMap';
import { TUTOR_ACTION_COPY } from '../components/tutors/tutorActionCopy';
import { getInitials } from '../components/tutors/tutorTableColumns';
import TutorProfileTab from '../components/tutors/details/TutorProfileTab';
import TutorTeachingTab from '../components/tutors/details/TutorTeachingTab';
import TutorVerificationTab from '../components/tutors/details/TutorVerificationTab';
import TutorDocumentsTab from '../components/tutors/details/TutorDocumentsTab';
import TutorPerformanceTab from '../components/tutors/details/TutorPerformanceTab';
import TutorAccountTab from '../components/tutors/details/TutorAccountTab';
import TutorReportsTab from '../components/tutors/details/TutorReportsTab';
import TutorRatingsTab from '../components/tutors/details/TutorRatingsTab';
import TutorApplicationsTab from '../components/tutors/details/TutorApplicationsTab';

import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import DoNotDisturbOnOutlinedIcon from '@mui/icons-material/DoNotDisturbOnOutlined';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';

import { useTutorDetail } from '../hooks/useTutorDetail';

function TutorDetailPage() {
  const { id } = useParams();
  const { tutor, loading, error, suspend, reactivate, terminate, resetVerification } = useTutorDetail(id);
  const { addItem } = useRecentlyViewed();

  const [rowAction, setRowAction] = useState(null);
  const [suspendReason, setSuspendReason] = useState('');

  useEffect(() => {
    if (tutor) {
      addItem({ id: tutor.id, type: 'tutor', label: tutor.name || 'Unnamed Tutor', sublabel: tutor.platformUserId ?? tutor.email, url: `/tutors/${tutor.id}` });
    }
  }, [tutor?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleConfirm = async () => {
    if (!rowAction) return;
    if (rowAction === 'suspend') await suspend(suspendReason);
    else if (rowAction === 'reactivate') await reactivate();
    else if (rowAction === 'terminate') await terminate();
    else if (rowAction === 'resetVerification') await resetVerification();
    setRowAction(null);
    setSuspendReason('');
  };

  const handleClose = () => {
    setRowAction(null);
    setSuspendReason('');
  };

  const quickPrimary = tutor
    ? [
        tutor.accountStatus === 'active' && {
          label: 'Suspend',
          icon: BlockOutlinedIcon,
          color: 'error',
          onClick: () => setRowAction('suspend'),
        },
        tutor.accountStatus === 'suspended' && {
          label: 'Reactivate',
          icon: CheckCircleOutlinedIcon,
          color: 'success',
          onClick: () => setRowAction('reactivate'),
        },
      ].filter(Boolean)
    : [];

  const quickSecondary = tutor
    ? [
        tutor.accountStatus !== 'terminated' && {
          label: 'Terminate',
          icon: DoNotDisturbOnOutlinedIcon,
          color: 'error',
          onClick: () => setRowAction('terminate'),
        },
        tutor.verificationStatus !== 'not_submitted' && {
          label: 'Reset Verification',
          icon: RestartAltOutlinedIcon,
          onClick: () => setRowAction('resetVerification'),
        },
      ].filter(Boolean)
    : [];

  const tabs = tutor
    ? [
        { label: 'Overview',     content: <TutorProfileTab tutor={tutor} /> },
        { label: 'Teaching',     content: <TutorTeachingTab tutor={tutor} /> },
        { label: 'Verification', content: <TutorVerificationTab tutor={tutor} /> },
        { label: 'Documents',    content: <TutorDocumentsTab tutor={tutor} /> },
        { label: 'Performance',  content: <TutorPerformanceTab tutor={tutor} /> },
        { label: 'Reports',      content: <TutorReportsTab tutorId={tutor.id} /> },
        { label: 'Ratings',      content: <TutorRatingsTab tutorId={tutor.id} /> },
        { label: 'Applications', content: <TutorApplicationsTab tutorId={tutor.id} /> },
        {
          label: 'Account',
          content: (
            <TutorAccountTab
              tutor={tutor}
              onSuspend={(t, reason) => suspend(reason)}
              onReactivate={() => reactivate()}
              onTerminate={() => terminate()}
              onResetVerification={() => resetVerification()}
            />
          ),
        },
      ]
    : [];

  const activeConfig = rowAction ? TUTOR_ACTION_COPY[rowAction] : null;

  return (
    <>
      <PageHeader
        title={tutor?.name ?? 'Tutor Detail'}
        breadcrumbs={[
          { label: 'Tutors', path: '/tutors' },
          { label: tutor?.name ?? id },
        ]}
      />

      <EntityPageLayout
        loading={loading}
        error={error}
        header={
          tutor && (
            <EntityHeader
              avatarText={getInitials(tutor.name)}
              name={tutor.name}
              platformId={tutor.platformUserId}
              statusChips={[
                <StatusChip key="v" status={VERIFICATION_STATUS_KEY[tutor.verificationStatus] ?? 'notSubmitted'} />,
                <StatusChip key="a" status={ACCOUNT_STATUS_KEY[tutor.accountStatus] ?? 'active'} />,
              ]}
              rating={tutor.rating}
              totalRatings={tutor.totalRatings}
              quickActions={
                <QuickActionPanel primary={quickPrimary} secondary={quickSecondary} />
              }
              backHref="/tutors"
              backLabel="All Tutors"
            />
          )
        }
        tabs={tabs}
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
        {rowAction === 'suspend' && (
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

export default TutorDetailPage;
