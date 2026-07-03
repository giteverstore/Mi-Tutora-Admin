import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import StatusChip from '../../management/StatusChip';
import ConfirmationDialog from '../../management/ConfirmationDialog';
import { FAMILY_ACTION_COPY } from '../familyActionCopy';

function FamilyAccountTab({ family, onSuspend, onReactivate, onTerminate }) {
  const [pendingAction, setPendingAction] = useState(null);
  const [suspendReason, setSuspendReason] = useState('');

  const canSuspend    = family.accountStatus === 'active';
  const canReactivate = family.accountStatus === 'suspended';
  const canTerminate  = family.accountStatus !== 'terminated';

  const activeConfig = pendingAction ? FAMILY_ACTION_COPY[pendingAction] : null;

  const handleConfirm = () => {
    if (pendingAction === 'suspend')    onSuspend?.(family, suspendReason);
    if (pendingAction === 'reactivate') onReactivate?.(family);
    if (pendingAction === 'terminate')  onTerminate?.(family);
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
        <Typography variant="subtitle2" fontWeight={700}>Account Status</Typography>
        <StatusChip status={family.accountStatus} />
      </Stack>

      {family.statusReason && (
        <Typography variant="body2" color="text.secondary">
          Reason: {family.statusReason}
        </Typography>
      )}

      {family.updatedAt && (
        <Typography variant="caption" color="text.secondary">
          Last updated: {new Date(family.updatedAt).toLocaleString()}
        </Typography>
      )}

      <Stack spacing={1.5}>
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
          color="success"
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
            placeholder="Required — stored on the family record"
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

export default FamilyAccountTab;
