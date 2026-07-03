import { useState, useEffect, useRef } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import SectionCard from './SectionCard';

const STORAGE_KEY = 'mi_tutora_exec_notes';
const MAX_CHARS = 2000;
const DEBOUNCE_MS = 800;

function readNotes() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

function saveNotes(text) {
  try {
    localStorage.setItem(STORAGE_KEY, text);
  } catch {}
}

function ExecutiveNotes() {
  const [value, setValue] = useState(() => readNotes());
  const [saved, setSaved] = useState(true);
  const debounceRef = useRef(null);

  useEffect(() => {
    setSaved(false);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      saveNotes(value);
      setSaved(true);
    }, DEBOUNCE_MS);
    return () => clearTimeout(debounceRef.current);
  }, [value]);

  const remaining = MAX_CHARS - value.length;

  return (
    <SectionCard
      title="Executive Notes"
      subtitle="Private notes — stored locally in this browser"
      action={
        <Typography variant="caption" color={saved ? 'text.disabled' : 'warning.main'}>
          {saved ? 'Saved' : 'Saving…'}
        </Typography>
      }
    >
      <TextField
        multiline
        fullWidth
        minRows={4}
        maxRows={10}
        value={value}
        onChange={(e) => {
          if (e.target.value.length <= MAX_CHARS) setValue(e.target.value);
        }}
        placeholder="Add notes visible only on this device…"
        variant="outlined"
        size="small"
        sx={{ '& .MuiOutlinedInput-root': { fontSize: '0.875rem' } }}
      />
      <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 0.75 }}>
        <Typography variant="caption" color="text.secondary">
          Notes are stored in browser localStorage — not synced to Firestore.
        </Typography>
        <Typography
          variant="caption"
          color={remaining < 200 ? 'warning.main' : 'text.disabled'}
        >
          {remaining.toLocaleString()} remaining
        </Typography>
      </Stack>
    </SectionCard>
  );
}

export default ExecutiveNotes;
