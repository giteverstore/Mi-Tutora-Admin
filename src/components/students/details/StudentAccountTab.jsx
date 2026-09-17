import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import StatusChip from '../../management/StatusChip';
import ConfirmationDialog from '../../management/ConfirmationDialog';
import { STUDENT_ACTION_COPY } from '../studentActionCopy';

function StudentAccountTab({ student, onDeactivate, onReactivate, onEditClick }) {
  const [pendingAction, setPendingAction] = useState(null);
  const [reason, setReason] = useState('');

  const canDeactivate = student.accountStatus === 'active';
  const canReactivate = student.accountStatus === 'inactive';

  const activeConfig = pendingAction ? STUDENT_ACTION_COPY[pendingAction] : null;

  const handleConfirm = () => {
    if (pendingAction === 'deactivate') onDeactivate?.(reason);
    if (pendingAction === 'reactivate') onReactivate?.();
    setPendingAction(null);
    setReason('');
  };

  const handleClose = () => {
    setPendingAction(null);
    setReason('');
  };

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Typography variant="subtitle2" fontWeight={700}>Account Status</Typography>
        <StatusChip status={student.accountStatus} />
      </Stack>

      {student.statusReason && (
        <Typography variant="body2" color="text.secondary">
          Reason: {student.statusReason}
        </Typography>
      )}

      {student.updatedAt && (
        <Typography variant="caption" color="text.secondary">
          Last updated: {new Date(student.updatedAt).toLocaleString()}
        </Typography>
      )}

      <Stack spacing={1.5}>
        <Button
          variant="outlined"
          startIcon={<EditOutlinedIcon />}
          onClick={onEditClick}
        >
          Edit Student
        </Button>
        <Button
          variant="outlined"
          color="warning"
          disabled={!canDeactivate}
          onClick={() => setPendingAction('deactivate')}
        >
          Deactivate Student
        </Button>
        <Button
          variant="outlined"
          color="success"
          disabled={!canReactivate}
          onClick={() => setPendingAction('reactivate')}
        >
          Reactivate Student
        </Button>
      </Stack>

      <Typography variant="caption" color="text.secondary">
        Students are never deleted — deactivating hides the profile from active matching without removing any data.
      </Typography>

      <ConfirmationDialog
        open={Boolean(pendingAction)}
        onClose={handleClose}
        onConfirm={handleConfirm}
        title={activeConfig?.title}
        description={activeConfig?.description}
        confirmLabel={activeConfig?.confirmLabel}
        confirmColor={activeConfig?.confirmColor ?? 'primary'}
      >
        {pendingAction === 'deactivate' && (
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
    </Stack>
  );
}

export default StudentAccountTab;
