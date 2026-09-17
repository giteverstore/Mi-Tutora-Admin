import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import KeyboardOutlinedIcon from '@mui/icons-material/KeyboardOutlined';
import { getSearchProviders } from '../../search/index';
import { navItems } from '../../routes/navConfig';
import { useAuth } from '../../context/AuthContext';
import { canAccessRoute } from '../../services/routePermissionService';

const DEBOUNCE_MS = 280;

/**
 * Global search + command palette dialog.
 *
 * When empty: shows quick-navigation links for all modules the current role
 * can access (same central route permission config as NavigationDrawer).
 * When populated: runs all registered search providers in parallel.
 * Ctrl+K: opened by TopAppBar's global keydown listener.
 */
function GlobalSearch({ open, onClose }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [term, setTerm] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);
  const visibleNavItems = navItems.filter((item) => canAccessRoute(user?.role, item.routeKey));

  const runSearch = useCallback(async (query) => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const providers = getSearchProviders();
    const settled = await Promise.allSettled(providers.map((p) => p.search(query)));
    const groups = providers
      .map((provider, i) => {
        const result = settled[i];
        return {
          provider,
          items: result.status === 'fulfilled' ? result.value : [],
        };
      })
      .filter((g) => g.items.length > 0);
    setResults(groups);
    setLoading(false);
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runSearch(term), DEBOUNCE_MS);
    return () => clearTimeout(debounceRef.current);
  }, [term, runSearch]);

  useEffect(() => {
    if (!open) {
      setTerm('');
      setResults([]);
      setLoading(false);
    }
  }, [open]);

  const handleSelect = (url) => {
    onClose();
    navigate(url);
  };

  const hasResults = results.length > 0;
  const showEmpty = !loading && term.trim().length > 0 && !hasResults;
  const showQuickNav = !term.trim();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{ paper: { 'aria-label': 'Command palette', sx: { overflow: 'hidden' } } }}
    >
      {/* Search input */}
      <Box sx={{ px: 2, pt: 2, pb: 1 }}>
        <TextField
          autoFocus
          fullWidth
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search tutors, reports, families… or navigate"
          variant="outlined"
          size="small"
          aria-label="Search tutors, reports, families, or navigate"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  {loading ? (
                    <CircularProgress size={16} />
                  ) : (
                    <SearchOutlinedIcon fontSize="small" color="action" />
                  )}
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <Chip label="Esc" size="small" variant="outlined" sx={{ fontSize: '0.65rem', height: 20 }} />
                </InputAdornment>
              ),
            },
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onClose();
          }}
        />
      </Box>

      {/* Quick navigation (shown when dialog is empty) */}
      {showQuickNav && (
        <Box sx={{ maxHeight: 400, overflowY: 'auto', pb: 1 }}>
          <Box sx={{ px: 2, pt: 1, pb: 0.5 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <KeyboardOutlinedIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
              <Typography variant="overline" color="text.secondary" fontSize="0.65rem" letterSpacing={1}>
                Quick Navigation
              </Typography>
            </Stack>
          </Box>
          <List dense disablePadding>
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <ListItemButton
                  key={item.path}
                  onClick={() => handleSelect(item.path)}
                  sx={{ px: 2, py: 0.75 }}
                >
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Icon fontSize="small" color="action" />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    slotProps={{ primary: { variant: 'body2', fontWeight: 500 } }}
                  />
                </ListItemButton>
              );
            })}
          </List>
          <Divider sx={{ mt: 0.5 }} />
          <Box sx={{ px: 2, py: 1 }}>
            <Typography variant="caption" color="text.secondary">
              Type to search across tutors, families, students and reports
            </Typography>
          </Box>
        </Box>
      )}

      {/* Empty search results message */}
      {showEmpty && (
        <Box sx={{ px: 3, py: 2 }}>
          <Typography variant="body2" color="text.secondary">
            No results found for "{term}"
          </Typography>
        </Box>
      )}

      {/* Search results grouped by provider */}
      {hasResults && (
        <Box sx={{ maxHeight: 400, overflowY: 'auto', pb: 1 }}>
          {results.map((group, gi) => {
            const ProviderIcon = group.provider.icon;
            return (
              <Box key={group.provider.entity}>
                {gi > 0 && <Divider />}
                <Box sx={{ px: 2, pt: 1.5, pb: 0.5 }}>
                  <Typography variant="overline" color="text.secondary" fontSize="0.65rem" letterSpacing={1}>
                    {group.provider.label}
                  </Typography>
                </Box>
                <List dense disablePadding>
                  {group.items.map((item) => (
                    <ListItemButton key={item.id} onClick={() => handleSelect(item.url)} sx={{ px: 2, py: 0.75 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <ProviderIcon fontSize="small" color={group.provider.color} />
                      </ListItemIcon>
                      <ListItemText
                        primary={item.label}
                        secondary={item.sublabel}
                        slotProps={{
                          primary: { variant: 'body2', fontWeight: 500 },
                          secondary: { variant: 'caption' },
                        }}
                      />
                    </ListItemButton>
                  ))}
                </List>
              </Box>
            );
          })}
        </Box>
      )}
    </Dialog>
  );
}

export default GlobalSearch;
