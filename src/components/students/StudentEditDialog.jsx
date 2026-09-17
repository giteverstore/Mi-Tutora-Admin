import { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import CircularProgress from '@mui/material/CircularProgress';

const CATEGORY_OPTIONS = ['school', 'programming', 'languages'];
const BOARD_OPTIONS = ['CBSE', 'ICSE', 'State Board', 'IB / IGCSE'];
const MODE_OPTIONS = ['online', 'offline', 'both'];

function toDraft(student) {
  return {
    name: student?.name ?? '',
    classLevel: student?.classLevel ?? '',
    board: student?.board ?? '',
    category: (student?.category ?? '').toLowerCase(),
    preferredMode: student?.preferredMode ?? '',
    budget: String(student?.budget ?? ''),
    learningGoal: student?.learningGoal ?? '',
    address: student?.address ?? '',
  };
}

/**
 * Lightweight "Edit Student" form — no equivalent full-profile edit exists
 * for Tutors/Families today (they only support status-change actions), so
 * this mirrors their Dialog/save-button conventions on a curated field set
 * rather than a full dynamic form builder.
 */
function StudentEditDialog({ open, student, onClose, onSave }) {
  const [draft, setDraft] = useState(() => toDraft(student));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setDraft(toDraft(student));
  }, [open, student]);

  const set = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        name: draft.name.trim(),
        classLevel: draft.classLevel.trim(),
        board: draft.board,
        category: draft.category,
        preferredMode: draft.preferredMode,
        budget: draft.budget ? parseInt(draft.budget, 10) : 0,
        learningGoal: draft.learningGoal.trim(),
        address: draft.address.trim(),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Edit Student</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 0.5 }}>
          <TextField
            label="Student Name"
            size="small"
            value={draft.name}
            onChange={(e) => set('name', e.target.value)}
            fullWidth
          />
          <TextField
            label="Class"
            size="small"
            value={draft.classLevel}
            onChange={(e) => set('classLevel', e.target.value)}
            fullWidth
          />
          <FormControl size="small" fullWidth>
            <InputLabel id="student-edit-board-label">Board</InputLabel>
            <Select
              labelId="student-edit-board-label"
              label="Board"
              value={draft.board}
              onChange={(e) => set('board', e.target.value)}
            >
              <MenuItem value=""><em>None</em></MenuItem>
              {BOARD_OPTIONS.map((b) => <MenuItem key={b} value={b}>{b}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl size="small" fullWidth>
            <InputLabel id="student-edit-category-label">Category</InputLabel>
            <Select
              labelId="student-edit-category-label"
              label="Category"
              value={draft.category}
              onChange={(e) => set('category', e.target.value)}
            >
              {CATEGORY_OPTIONS.map((c) => (
                <MenuItem key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" fullWidth>
            <InputLabel id="student-edit-mode-label">Learning Mode</InputLabel>
            <Select
              labelId="student-edit-mode-label"
              label="Learning Mode"
              value={draft.preferredMode}
              onChange={(e) => set('preferredMode', e.target.value)}
            >
              {MODE_OPTIONS.map((m) => (
                <MenuItem key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Monthly Budget (₹)"
            size="small"
            type="number"
            value={draft.budget}
            onChange={(e) => set('budget', e.target.value)}
            slotProps={{ htmlInput: { min: 0 } }}
            fullWidth
          />
          <TextField
            label="Learning Goal"
            size="small"
            value={draft.learningGoal}
            onChange={(e) => set('learningGoal', e.target.value)}
            multiline
            minRows={2}
            fullWidth
          />
          <TextField
            label="Address"
            size="small"
            value={draft.address}
            onChange={(e) => set('address', e.target.value)}
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit" disabled={saving}>
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disabled={saving || !draft.name.trim()}
          startIcon={saving ? <CircularProgress size={14} color="inherit" /> : undefined}
        >
          {saving ? 'Saving…' : 'Save Changes'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default StudentEditDialog;
