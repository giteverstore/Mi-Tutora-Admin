import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import { useAuth } from '../context/AuthContext';
import { getRouteLabel } from '../services/routePermissionService';

/**
 * Rendered by RoleProtectedRoute in place of the requested page when the
 * current admin's role isn't authorized for it — never a redirect, per the
 * Authorization Layer ticket ("do not redirect unauthorized users back to
 * the dashboard").
 */
function AccessDenied({ routeKey }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <Box sx={{ display: 'flex', minHeight: '60vh', alignItems: 'center', justifyContent: 'center', p: 2 }}>
      <Card elevation={0} sx={{ maxWidth: 480, width: '100%' }}>
        <CardContent sx={{ py: 6 }}>
          <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center' }}>
            <BlockOutlinedIcon sx={{ fontSize: 48, color: 'error.main' }} aria-hidden="true" />
            <Typography variant="h5" fontWeight={700}>
              Access Denied
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Your role does not have permission to access {getRouteLabel(routeKey)}.
            </Typography>
            <Chip
              label={`Current role: ${user?.role ?? 'Unknown'}`}
              size="small"
              variant="outlined"
              sx={{ fontWeight: 600 }}
            />
            <Button variant="contained" onClick={() => navigate('/')} sx={{ mt: 1 }}>
              Back to Dashboard
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}

export default AccessDenied;
