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
import RiskScoreCard from '../components/common/RiskScoreCard';

import { FAMILY_ACTION_COPY } from '../components/families/familyActionCopy';
import { getInitials } from '../components/families/familyTableColumns';
import FamilyProfileTab from '../components/families/details/FamilyProfileTab';
import FamilyStudentsTab from '../components/families/details/FamilyStudentsTab';
import FamilyTuitionRequestsTab from '../components/families/details/FamilyTuitionRequestsTab';
import FamilyApplicationsTab from '../components/families/details/FamilyApplicationsTab';
import FamilyTutorsTab from '../components/families/details/FamilyTutorsTab';
import FamilyReportsTab from '../components/families/details/FamilyReportsTab';
import FamilyActivityTab from '../components/families/details/FamilyActivityTab';
import FamilyAccountTab from '../components/families/details/FamilyAccountTab';

import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import DoNotDisturbOnOutlinedIcon from '@mui/icons-material/DoNotDisturbOnOutlined';

import { useFamilyDetail } from '../hooks/useFamilyDetail';

function deriveRiskScore(family) {
  let score = 0;
  if (family.accountStatus === 'terminated') score += 40;
  else if (family.accountStatus === 'suspended') score += 30;
  const rc = family.reportCount ?? 0;
  if (rc >= 3) score += 40;
  else if (rc === 2) score += 30;
  else if (rc === 1) score += 15;
  score += Math.round((100 - (family.profileCompletion ?? 0)) * 0.2);
  return Math.min(score, 100);
}

function deriveRiskLevel(score) {
  if (score >= 70) return 'critical';
  if (score >= 50) return 'high';
  if (score >= 25) return 'medium';
  return 'low';
}

function FamilyDetailPage() {
  const { id } = useParams();
  const { family, loading, error, suspend, reactivate, terminate } = useFamilyDetail(id);
  const { addItem } = useRecentlyViewed();

  const [rowAction, setRowAction]         = useState(null);
  const [suspendReason, setSuspendReason] = useState('');

  useEffect(() => {
    if (family) {
      addItem({ id: family.id, type: 'family', label: family.name || 'Unnamed Family', sublabel: family.platformUserId ?? family.email, url: `/families/${family.id}` });
    }
  }, [family?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleConfirm = async () => {
    if (!rowAction) return;
    if (rowAction === 'suspend')    await suspend(suspendReason);
    if (rowAction === 'reactivate') await reactivate();
    if (rowAction === 'terminate')  await terminate();
    setRowAction(null);
    setSuspendReason('');
  };

  const handleClose = () => {
    setRowAction(null);
    setSuspendReason('');
  };

  const quickPrimary = family
    ? [
        family.accountStatus === 'active' && {
          label: 'Suspend',
          icon: BlockOutlinedIcon,
          color: 'error',
          onClick: () => setRowAction('suspend'),
        },
        family.accountStatus === 'suspended' && {
          label: 'Reactivate',
          icon: CheckCircleOutlinedIcon,
          color: 'success',
          onClick: () => setRowAction('reactivate'),
        },
      ].filter(Boolean)
    : [];

  const quickSecondary = family
    ? [
        family.accountStatus !== 'terminated' && {
          label: 'Terminate',
          icon: DoNotDisturbOnOutlinedIcon,
          color: 'error',
          onClick: () => setRowAction('terminate'),
        },
      ].filter(Boolean)
    : [];

  const riskScore = family ? deriveRiskScore(family) : 0;
  const riskLevel = deriveRiskLevel(riskScore);
  const riskFactors = family
    ? [
        { label: 'Account Status',    value: family.accountStatus,                weight: 'high' },
        { label: 'Reports Filed',     value: family.reportCount ?? 0,             weight: 'high' },
        { label: 'Profile Completion',value: `${family.profileCompletion ?? 0}%`, weight: 'low' },
        { label: 'Active Requests',   value: family.activeRequestCount ?? 0,      weight: 'medium' },
      ]
    : [];

  const tabs = family
    ? [
        {
          label: 'Overview',
          content: (
            <>
              <FamilyProfileTab family={family} />
              {riskScore > 0 && (
                <RiskScoreCard
                  score={riskScore}
                  level={riskLevel}
                  factors={riskFactors}
                  title="Risk Assessment"
                  sx={{ mt: 3 }}
                />
              )}
            </>
          ),
        },
        { label: 'Students',         content: <FamilyStudentsTab parentId={family.id} /> },
        { label: 'Tuition Requests', content: <FamilyTuitionRequestsTab parentId={family.id} /> },
        { label: 'Applications',     content: <FamilyApplicationsTab parentId={family.id} /> },
        { label: 'Tutors',           content: <FamilyTutorsTab parentId={family.id} /> },
        { label: 'Reports',          content: <FamilyReportsTab parentId={family.id} /> },
        { label: 'Activity',         content: <FamilyActivityTab parentId={family.id} /> },
        {
          label: 'Account',
          content: (
            <FamilyAccountTab
              family={family}
              onSuspend={(f, reason) => suspend(reason)}
              onReactivate={() => reactivate()}
              onTerminate={() => terminate()}
            />
          ),
        },
      ]
    : [];

  const activeConfig = rowAction ? FAMILY_ACTION_COPY[rowAction] : null;

  return (
    <>
      <PageHeader
        title={family?.name ?? 'Family Detail'}
        breadcrumbs={[
          { label: 'Family Management', path: '/families' },
          { label: family?.name ?? id },
        ]}
      />

      <EntityPageLayout
        loading={loading}
        error={error}
        header={
          family && (
            <EntityHeader
              avatarText={getInitials(family.name)}
              name={family.name}
              platformId={family.platformUserId}
              statusChips={[
                <StatusChip key="status" status={family.accountStatus} />,
              ]}
              quickActions={
                <QuickActionPanel primary={quickPrimary} secondary={quickSecondary} />
              }
              backHref="/families"
              backLabel="All Families"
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

export default FamilyDetailPage;
