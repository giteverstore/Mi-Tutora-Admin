import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

const NotificationContext = createContext(null);

const DEFAULT_DURATION_MS = 5000;

// Single shared Snackbar/Alert pair mounted once at the app root — the
// reusable notification helper referenced by the ticket. Any component can
// call useNotification() instead of rendering its own Snackbar, so the app
// never accumulates duplicate/inconsistent toast implementations.
export function NotificationProvider({ children }) {
  const [notification, setNotification] = useState(null);

  const notify = useCallback((message, severity = 'info', duration = DEFAULT_DURATION_MS) => {
    setNotification({ message, severity, duration, key: Date.now() });
  }, []);

  const notifySuccess = useCallback((message, duration) => notify(message, 'success', duration), [notify]);
  const notifyError = useCallback((message, duration) => notify(message, 'error', duration), [notify]);
  const notifyInfo = useCallback((message, duration) => notify(message, 'info', duration), [notify]);
  const notifyWarning = useCallback((message, duration) => notify(message, 'warning', duration), [notify]);

  const handleClose = useCallback((_, reason) => {
    if (reason === 'clickaway') return;
    setNotification(null);
  }, []);

  const value = useMemo(
    () => ({ notify, notifySuccess, notifyError, notifyInfo, notifyWarning }),
    [notify, notifySuccess, notifyError, notifyInfo, notifyWarning],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <Snackbar
        key={notification?.key}
        open={Boolean(notification)}
        autoHideDuration={notification?.duration ?? DEFAULT_DURATION_MS}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleClose} severity={notification?.severity ?? 'info'} variant="filled" sx={{ width: '100%' }}>
          {notification?.message}
        </Alert>
      </Snackbar>
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}
