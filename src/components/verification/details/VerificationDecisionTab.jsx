import { useMemo, useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import StatusChip from '../../management/StatusChip';
import ConfirmationDialog from '../../management/ConfirmationDialog';
import { CASE_STATUS_KEY } from '../verificationStatusMap';
import { VERIFICATION_ACTION_COPY } from '../verificationActionCopy';

function VerificationDecisionTab({ item, onApprove, onReject, onRequestReupload }) {
  const [pendingAction, setPendingAction] = useState(null);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  const hasRequiredDocs = useMemo(() => {
    const hasPan = item.documents.some(
      (d) => d.key === 'PAN_CARD' && d.status !== 'not_submitted',
    );
    const hasDegree = item.documents.some(
      (d) =>
        (d.key === 'DEGREE_CERTIFICATE' || d.key === 'DIPLOMA_CERTIFICATE') &&
        d.status !== 'not_submitted',
    );
    return hasPan && hasDegree;
  }, [item.documents]);

  const activeConfig = pendingAction ? VERIFICATION_ACTION_COPY[pendingAction] : null;
  const needsReason = pendingAction === 'rejected' || pendingAction === 'needs_reupload';

  const handleOpen = (action) => {
    setReason('');
    setPendingAction(action);
  };

  const handleClose = () => {
    setPendingAction(null);
    setReason('');
  };

  const handleConfirm = async () => {
    if (needsReason && !reason.trim()) return;
    setSaving(true);
    try {
      if (pendingAction === 'approved') await onApprove(item);
      if (pendingAction === 'rejected') await onReject(item, reason.trim());
      if (pendingAction === 'needs_reupload') await onRequestReupload(item, reason.trim());
    } finally {
      setSaving(false);
      handleClose();
    }
  };

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Typography variant="subtitle2" fontWeight={700}>
          Verification Status
        </Typography>
        <StatusChip status={CASE_STATUS_KEY[item.status]} />
      </Stack>

      {!hasRequiredDocs && item.status !== 'approved' && (
        <Alert severity="warning" sx={{ py: 0.5 }}>
          PAN Card and Degree Certificate must be uploaded before approval.
        </Alert>
      )}

      <Stack spacing={1.5}>
        <Button
          variant="outlined"
          color="success"
          startIcon={<CheckCircleOutlinedIcon />}
          disabled={item.status === 'approved' || !hasRequiredDocs}
          onClick={() => handleOpen('approved')}
        >
          Approve
        </Button>
        <Button
          variant="outlined"
          color="error"
          startIcon={<BlockOutlinedIcon />}
          disabled={item.status === 'rejected'}
          onClick={() => handleOpen('rejected')}
        >
          Reject
        </Button>
        <Button
          variant="outlined"
          color="warning"
          startIcon={<UploadFileOutlinedIcon />}
          disabled={item.status === 'needs_reupload'}
          onClick={() => handleOpen('needs_reupload')}
        >
          Request Re-upload
        </Button>
      </Stack>

      <ConfirmationDialog
        open={Boolean(pendingAction)}
        onClose={handleClose}
        onConfirm={handleConfirm}
        title={activeConfig?.title}
        description={activeConfig?.description}
        confirmLabel={saving ? 'Saving…' : (activeConfig?.confirmLabel ?? 'Confirm')}
        confirmColor={activeConfig?.confirmColor ?? 'primary'}
      >
        {needsReason && (
          <TextField
            fullWidth
            size="small"
            sx={{ mt: 2 }}
            label="Reason *"
            placeholder="Enter reason…"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            error={needsReason && !reason.trim()}
            helperText={needsReason && !reason.trim() ? 'Reason is required.' : ''}
          />
        )}
      </ConfirmationDialog>
    </Stack>
  );
}

export default VerificationDecisionTab;
