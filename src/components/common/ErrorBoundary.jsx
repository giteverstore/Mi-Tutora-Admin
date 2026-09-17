import { Component } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined';
import ReplayOutlinedIcon from '@mui/icons-material/ReplayOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';

// React error boundaries must be class components — there is no hook
// equivalent for getDerivedStateFromError/componentDidCatch. This class
// stays internal; the exported ErrorBoundary below supplies navigate()
// via a small function wrapper so callers never touch the class directly.
class ErrorBoundaryImpl extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info);
  }

  handleRetry = () => {
    // Resetting hasError remounts children fresh — any hooks/effects that
    // fetch data run again, which is what "Retry" means for a render crash.
    this.setState({ hasError: false });
  };

  handleGoToDashboard = () => {
    this.setState({ hasError: false });
    this.props.navigate('/');
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', px: 2, py: 8 }}>
          <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center', maxWidth: 420 }}>
            <ErrorOutlineIcon sx={{ fontSize: 48, color: 'error.main' }} />
            <Typography variant="h6" fontWeight={700}>
              {this.props.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {this.props.description}
            </Typography>
            <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap', justifyContent: 'center' }}>
              <Button variant="outlined" startIcon={<ReplayOutlinedIcon />} onClick={this.handleRetry}>
                Retry
              </Button>
              <Button variant="outlined" startIcon={<HomeOutlinedIcon />} onClick={this.handleGoToDashboard}>
                Go to Dashboard
              </Button>
              <Button variant="contained" startIcon={<RestartAltOutlinedIcon />} onClick={this.handleReload}>
                Reload
              </Button>
            </Stack>
          </Stack>
        </Box>
      );
    }
    return this.props.children;
  }
}

// title/description let callers customize the fallback copy per protected area
// (e.g. "This report could not be displayed") without changing the behavior.
function ErrorBoundary({
  children,
  title = 'Something went wrong',
  description = 'An unexpected error occurred while displaying this page.',
}) {
  const navigate = useNavigate();
  return (
    <ErrorBoundaryImpl navigate={navigate} title={title} description={description}>
      {children}
    </ErrorBoundaryImpl>
  );
}

export default ErrorBoundary;
