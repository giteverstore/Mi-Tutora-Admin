import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useAuth } from '../context/AuthContext';
import { canAccessRoute } from '../services/routePermissionService';
import AccessDenied from '../pages/AccessDenied';

/**
 * Verifies authentication (mirrors ProtectedRoute, which already guards the
 * routes this nests under — kept here too so this component is correct on
 * its own) and role authorization for a given route group.
 *
 * Unlike an auth failure (redirected to /login), an authorization failure
 * renders AccessDenied in place — never a redirect back to the dashboard.
 *
 * routeKey is declared per top-level <Route> in AppRoutes.jsx; the actual
 * permission logic lives entirely in routePermissionService.js, so adding a
 * role or route never requires touching this component.
 */
function RoleProtectedRoute({ routeKey }) {
  const { isAuthenticated, initializing, user } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <Box sx={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!canAccessRoute(user?.role, routeKey)) {
    return <AccessDenied routeKey={routeKey} />;
  }

  return <Outlet />;
}

export default RoleProtectedRoute;
