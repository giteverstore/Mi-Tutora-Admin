import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import AssignmentIndOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import PriorityHighOutlinedIcon from '@mui/icons-material/PriorityHighOutlined';
import StatusChip from '../../management/StatusChip';
import ConfirmationDialog from '../../management/ConfirmationDialog';
import { CASE_STATUS_KEY } from '../reportStatusMap';
import { REPORT_ACTION_COPY } from '../reportActionCopy';

function ReportReviewTab({ item, onAssignToMe, onMarkInProgress, onResolve, onReject, onEscalate }) {
  const [pendingAction, setPendingAction] = useState(null);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  const activeConfig = pendingAction ? REPORT_ACTION_COPY[pendingAction] : null;
  const needsReason = activeConfig?.needsReason ?? false;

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
      if (pendingAction === 'assign_to_me') await onAssignToMe(item);
      if (pendingAction === 'mark_in_progress') await onMarkInProgress(item);
      if (pendingAction === 'resolved') await onResolve(item, reason.trim());
      if (pendingAction === 'rejected') await onReject(item, reason.trim());
      if (pendingAction === 'escalate') await onEscalate(item, reason.trim());
    } finally {
      setSaving(false);
      handleClose();
    }
  };

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Typography variant="subtitle2" fontWeight={700}>
          Review Status
        </Typography>
        <StatusChip status={CASE_STATUS_KEY[item.status]} />
      </Stack>

      <Stack spacing={1.5}>
        <Button
          variant="outlined"
          color="warning"
          startIcon={<AssignmentIndOutlinedIcon />}
          disabled={item.status !== 'pending'}
          onClick={() => handleOpen('assign_to_me')}
        >
          Assign to Me
        </Button>
        <Button
          variant="outlined"
          color="warning"
          startIcon={<PlayArrowOutlinedIcon />}
          disabled={item.status !== 'pending'}
          onClick={() => handleOpen('mark_in_progress')}
        >
          Mark In Progress
        </Button>
        <Button
          variant="outlined"
          color="success"
          startIcon={<CheckCircleOutlinedIcon />}
          disabled={item.status === 'resolved' || item.status !== 'under_review'}
          onClick={() => handleOpen('resolved')}
        >
          Resolve
        </Button>
        <Button
          variant="outlined"
          color="error"
          startIcon={<BlockOutlinedIcon />}
          disabled={item.status === 'rejected' || item.status === 'dismissed' || item.status === 'resolved'}
          onClick={() => handleOpen('rejected')}
        >
          Reject
        </Button>
        <Button
          variant="outlined"
          color="info"
          startIcon={<PriorityHighOutlinedIcon />}
          disabled={item.status !== 'under_review'}
          onClick={() => handleOpen('escalate')}
        >
          Escalate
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
            label={activeConfig?.reasonLabel ?? 'Notes *'}
            placeholder={activeConfig?.reasonPlaceholder ?? 'Enter notes...'}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            error={needsReason && !reason.trim()}
            helperText={needsReason && !reason.trim() ? 'This field is required.' : ''}
            multiline
            minRows={2}
          />
        )}
      </ConfirmationDialog>
    </Stack>
  );
}

export default ReportReviewTab;
