import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import theme from './theme';
import AppRoutes from './routes/AppRoutes';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is considered fresh for 2 minutes — navigating back to a page
      // visited within that window reuses the cache instead of re-hitting
      // Firestore. gcTime keeps it around another 10 minutes after all
      // observers unmount, so a quick detour (e.g. into a detail page and
      // back) still finds the list cached.
      staleTime: 2 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      // Admin dashboard, not a consumer app — an admin tabbing back in
      // mid-review shouldn't trigger a surprise refetch/reflow.
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <NotificationProvider>
            <AuthProvider>
              <AppRoutes />
            </AuthProvider>
          </NotificationProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
