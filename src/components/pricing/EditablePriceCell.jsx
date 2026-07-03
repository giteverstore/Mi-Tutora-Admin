import { useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import { formatCurrencyValue } from '../../utils/format';

function EditablePriceCell({ rule, isEditing, onStartEdit, onSave, onCancel }) {
  const [draft, setDraft] = useState(String(rule.currentPrice));

  useEffect(() => {
    setDraft(String(rule.currentPrice));
  }, [rule.currentPrice, isEditing]);

  const handleSave = () => {
    const parsed = Number(draft);
    if (Number.isNaN(parsed) || parsed < 0) return;
    onSave(rule.id, parsed);
  };

  if (!isEditing) {
    return (
      <Stack
        direction="row"
        spacing={0.5}
        onClick={(event) => event.stopPropagation()}
        sx={{ alignItems: 'center' }}
      >
        <Typography variant="body2" fontWeight={600}>
          {formatCurrencyValue(rule.currentPrice, rule.currency)}
        </Typography>
        <Tooltip title="Edit price">
          <IconButton size="small" onClick={() => onStartEdit(rule.id)}>
            <EditOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
    );
  }

  return (
    <Stack direction="row" spacing={0.5} onClick={(event) => event.stopPropagation()} sx={{ alignItems: 'center' }}>
      <TextField
        size="small"
        type="number"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        autoFocus
        sx={{ width: 100 }}
        slotProps={{ htmlInput: { min: 0, step: 0.5 } }}
      />
      <Tooltip title="Save">
        <IconButton size="small" color="success" onClick={handleSave}>
          <CheckOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Cancel">
        <IconButton size="small" color="error" onClick={onCancel}>
          <CloseOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}

export default EditablePriceCell;
