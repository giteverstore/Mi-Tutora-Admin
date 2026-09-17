import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import { KEYBOARD_SHORTCUTS } from '../../utils/keyboardShortcuts';

/**
 * Reference dialog listing all supported global keyboard shortcuts.
 * Opened via Ctrl+K menu / "?" key / Help menu item (see KeyboardShortcutsContext).
 */
function ShortcutsHelpDialog({ open, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth aria-labelledby="shortcuts-help-title">
      <DialogTitle id="shortcuts-help-title">Keyboard Shortcuts</DialogTitle>
      <DialogContent>
        <Table size="small" aria-label="Keyboard shortcuts reference">
          <TableBody>
            {KEYBOARD_SHORTCUTS.map((shortcut) => (
              <TableRow key={shortcut.combo}>
                <TableCell component="th" scope="row" sx={{ border: 0, pl: 0 }}>
                  {shortcut.description}
                </TableCell>
                <TableCell align="right" sx={{ border: 0, pr: 0 }}>
                  <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
                    {shortcut.combo.split(' + ').map((key) => (
                      <Chip
                        key={key}
                        label={key}
                        size="small"
                        variant="outlined"
                        sx={{ fontFamily: 'monospace', fontWeight: 600 }}
                      />
                    ))}
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} variant="contained" autoFocus>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ShortcutsHelpDialog;
