import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import { useAuth } from '../context/AuthContext';
import { getAuthErrorCopy } from '../components/auth/authErrorMessages';
import { getPreferences } from '../services/dashboardPreferencesService';

function Login() {
  const { login, loading, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotOpen, setForgotOpen] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={location.state?.from?.pathname ?? '/'} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const authUser = await login(email, password, rememberMe);
      // A deep link that triggered the login redirect always wins; otherwise
      // land on the admin's own saved preference or their role's default.
      const deepLinkTarget = location.state?.from?.pathname;
      const target = deepLinkTarget ?? (await getPreferences(authUser.role)).defaultLandingPage ?? '/';
      navigate(target, { replace: true });
    } catch {
      // Error is already captured in AuthContext's state and rendered below.
    }
  };

  const errorCopy = error ? getAuthErrorCopy(error.code) : null;

  return (
    <>
      <Card sx={{ width: '100%', maxWidth: 420 }}>
        <CardContent sx={{ p: 4 }}>
          <Stack spacing={3}>
            <Stack spacing={1} sx={{ alignItems: 'center' }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                }}
              >
                <SchoolOutlinedIcon fontSize="large" />
              </Box>
              <Typography variant="h5" fontWeight={700}>
                Mi Tutora Admin
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center">
                Sign in with your administrator account
              </Typography>
            </Stack>

            {errorCopy && (
              <Alert severity={errorCopy.severity} onClose={clearError}>
                <strong>{errorCopy.title}.</strong> {errorCopy.description}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Stack spacing={2}>
                <TextField
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  fullWidth
                  required
                  autoFocus
                  autoComplete="email"
                  disabled={loading}
                />
                <TextField
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  fullWidth
                  required
                  autoComplete="current-password"
                  disabled={loading}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword((prev) => !prev)}
                            edge="end"
                            size="small"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                          >
                            {showPassword ? (
                              <VisibilityOffOutlinedIcon fontSize="small" />
                            ) : (
                              <VisibilityOutlinedIcon fontSize="small" />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
                <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={rememberMe}
                        onChange={(event) => setRememberMe(event.target.checked)}
                        disabled={loading}
                        size="small"
                      />
                    }
                    label={<Typography variant="body2">Remember me</Typography>}
                  />
                  <Link component="button" type="button" variant="body2" onClick={() => setForgotOpen(true)}>
                    Forgot password?
                  </Link>
                </Stack>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
                >
                  {loading ? 'Signing in…' : 'Sign In'}
                </Button>
              </Stack>
            </Box>

            {/* <Accordion elevation={0} disableGutters sx={{ bgcolor: 'transparent', '&:before': { display: 'none' } }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: 0, minHeight: 'auto' }}>
                <Typography variant="caption" color="text.secondary">
                  Demo credentials (mock only)
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 0, pt: 0 }}>
                <Stack spacing={0.5}>
                  <Typography variant="caption" color="text.secondary">
                    admin@mitutora.com / Admin@123 — active Super Admin
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    disabled@mitutora.com / Disabled@123 — disabled account
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    tutor@mitutora.com / Tutor@123 — non-admin account
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    network-error@mitutora.com / any password — simulated network error
                  </Typography>
                </Stack>
              </AccordionDetails>
            </Accordion> */}

            <Typography variant="caption" color="text.secondary" align="center">
              Administrator access only. There is no public registration for this dashboard.
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      <Dialog open={forgotOpen} onClose={() => setForgotOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Forgot your password?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Password reset isn't available in this preview. Contact a Super Admin to have your password reset.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setForgotOpen(false)} variant="contained">
            Got it
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default Login;
