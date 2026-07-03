import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Divider from '@mui/material/Divider';
import Box from '@mui/material/Box';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import NoteOutlinedIcon from '@mui/icons-material/NoteOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import StatusChip from '../../management/StatusChip';
import ConfirmationDialog from '../../management/ConfirmationDialog';
import InfoRow from '../../common/InfoRow';
import { ACCOUNT_STATUS_KEY, VERIFICATION_STATUS_KEY } from '../tutorStatusMap';
import { TUTOR_ACTION_COPY } from '../tutorActionCopy';
import dayjs from '../../../utils/dayjs';

function TutorAccountTab({ tutor, onSuspend, onReactivate, onTerminate, onResetVerification }) {
  const [pendingAction, setPendingAction] = useState(null);
  const [suspendReason, setSuspendReason] = useState('');

  const canSuspend = tutor.accountStatus === 'active';
  const canReactivate = tutor.accountStatus === 'suspended';
  const canTerminate = tutor.accountStatus !== 'terminated';
  const canResetVerification = tutor.verificationStatus !== 'not_submitted';

  const activeConfig = pendingAction ? TUTOR_ACTION_COPY[pendingAction] : null;

  const handleConfirm = () => {
    if (pendingAction === 'suspend') onSuspend(tutor, suspendReason);
    else if (pendingAction === 'reactivate') onReactivate(tutor);
    else if (pendingAction === 'terminate') onTerminate(tutor);
    else if (pendingAction === 'resetVerification') onResetVerification(tutor);
    setPendingAction(null);
    setSuspendReason('');
  };

  const handleClose = () => {
    setPendingAction(null);
    setSuspendReason('');
  };

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Typography variant="subtitle2" fontWeight={700}>
          Account Status
        </Typography>
        <StatusChip status={ACCOUNT_STATUS_KEY[tutor.accountStatus] ?? 'active'} />
      </Stack>

      {tutor.statusReason && (
        <InfoRow icon={NoteOutlinedIcon} label="Status Reason" value={tutor.statusReason} />
      )}
      {tutor.updatedAt && tutor.updatedBy && (
        <InfoRow
          icon={AdminPanelSettingsOutlinedIcon}
          label="Last Admin Action"
          value={`${tutor.updatedBy} · ${dayjs(tutor.updatedAt).format('MMM D, YYYY')}`}
        />
      )}

      <Divider />

      <Box>
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
          Verification
        </Typography>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1.5 }}>
          <StatusChip status={VERIFICATION_STATUS_KEY[tutor.verificationStatus] ?? 'notSubmitted'} />
          {tutor.verifiedAt && (
            <Typography variant="caption" color="text.secondary">
              Verified {dayjs(tutor.verifiedAt).format('MMM D, YYYY')}
            </Typography>
          )}
        </Stack>
        <Button
          variant="outlined"
          size="small"
          color="warning"
          disabled={!canResetVerification}
          onClick={() => setPendingAction('resetVerification')}
        >
          Reset Verification
        </Button>
      </Box>

      <Divider />

      <Stack spacing={1.5}>
        <Typography variant="subtitle2" fontWeight={700}>
          Account Actions
        </Typography>
        <Button
          variant="outlined"
          color="warning"
          disabled={!canSuspend}
          onClick={() => setPendingAction('suspend')}
        >
          Suspend Account
        </Button>
        <Button
          variant="outlined"
          color="primary"
          disabled={!canReactivate}
          onClick={() => setPendingAction('reactivate')}
        >
          Reactivate Account
        </Button>
        <Button
          variant="outlined"
          color="error"
          disabled={!canTerminate}
          onClick={() => setPendingAction('terminate')}
        >
          Terminate Account
        </Button>
      </Stack>

      <ConfirmationDialog
        open={Boolean(pendingAction)}
        onClose={handleClose}
        onConfirm={handleConfirm}
        title={activeConfig?.title}
        description={activeConfig?.description}
        confirmLabel={activeConfig?.confirmLabel}
        confirmColor={activeConfig?.confirmColor ?? 'primary'}
      >
        {pendingAction === 'suspend' && (
          <TextField
            autoFocus
            fullWidth
            multiline
            rows={2}
            label="Reason for suspension"
            placeholder="Required — will be stored on the tutor record"
            value={suspendReason}
            onChange={(e) => setSuspendReason(e.target.value)}
            sx={{ mt: 1.5 }}
            size="small"
          />
        )}
      </ConfirmationDialog>
    </Stack>
  );
}

export default TutorAccountTab;
