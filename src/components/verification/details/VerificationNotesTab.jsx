import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import AddCommentOutlinedIcon from '@mui/icons-material/AddCommentOutlined';
import EmptyState from '../../management/EmptyState';
import dayjs from '../../../utils/dayjs';

function VerificationNotesTab({ item, onAddNote }) {
  const [draft, setDraft] = useState('');

  const handleAdd = () => {
    if (!draft.trim()) return;
    onAddNote(item.id, draft);
    setDraft('');
  };

  return (
    <Stack spacing={3}>
      <Stack spacing={1.5}>
        <TextField
          multiline
          minRows={2}
          placeholder="Add an internal note (visible to admins only)..."
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <Button
          variant="contained"
          size="small"
          startIcon={<AddCommentOutlinedIcon />}
          onClick={handleAdd}
          disabled={!draft.trim()}
          sx={{ alignSelf: 'flex-start' }}
        >
          Add Note
        </Button>
      </Stack>
      <Divider />
      {item.notes.length === 0 ? (
        <EmptyState title="No internal notes yet" description="Notes added here are only visible to admins." />
      ) : (
        <Stack spacing={2}>
          {item.notes.map((note) => (
            <Box key={note.id}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'baseline', mb: 0.25 }}>
                <Typography variant="body2" fontWeight={600}>
                  {note.author}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {dayjs(note.date).fromNow()}
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary">
                {note.text}
              </Typography>
            </Box>
          ))}
        </Stack>
      )}
    </Stack>
  );
}

export default VerificationNotesTab;
