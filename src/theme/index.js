import { createTheme } from '@mui/material/styles';
import { palette } from './palette';
import { typography } from './typography';

const theme = createTheme({
  palette,
  typography,
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0px 1px 2px rgba(14, 75, 63, 0.08)',
    '0px 1px 3px rgba(14, 75, 63, 0.1)',
    '0px 2px 4px rgba(14, 75, 63, 0.1)',
    '0px 2px 6px rgba(14, 75, 63, 0.1)',
    '0px 3px 8px rgba(14, 75, 63, 0.12)',
    '0px 3px 8px rgba(14, 75, 63, 0.12)',
    '0px 4px 10px rgba(14, 75, 63, 0.12)',
    '0px 4px 10px rgba(14, 75, 63, 0.12)',
    '0px 4px 12px rgba(14, 75, 63, 0.14)',
    '0px 4px 12px rgba(14, 75, 63, 0.14)',
    '0px 5px 14px rgba(14, 75, 63, 0.14)',
    '0px 5px 14px rgba(14, 75, 63, 0.14)',
    '0px 6px 16px rgba(14, 75, 63, 0.16)',
    '0px 6px 16px rgba(14, 75, 63, 0.16)',
    '0px 6px 16px rgba(14, 75, 63, 0.16)',
    '0px 7px 18px rgba(14, 75, 63, 0.16)',
    '0px 7px 18px rgba(14, 75, 63, 0.16)',
    '0px 7px 18px rgba(14, 75, 63, 0.16)',
    '0px 8px 20px rgba(14, 75, 63, 0.18)',
    '0px 8px 20px rgba(14, 75, 63, 0.18)',
    '0px 8px 20px rgba(14, 75, 63, 0.18)',
    '0px 9px 22px rgba(14, 75, 63, 0.18)',
    '0px 9px 22px rgba(14, 75, 63, 0.18)',
    '0px 9px 22px rgba(14, 75, 63, 0.18)',
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: palette.background.default,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: palette.primary.main,
          color: palette.primary.contrastText,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: palette.background.paper,
          borderRight: `1px solid ${palette.divider}`,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: `1px solid ${palette.divider}`,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          marginInline: 8,
          '&.Mui-selected': {
            backgroundColor: 'rgba(14, 75, 63, 0.12)',
            color: palette.primary.main,
            '& .MuiListItemIcon-root': {
              color: palette.primary.main,
            },
          },
        },
      },
    },
  },
});

export default theme;
