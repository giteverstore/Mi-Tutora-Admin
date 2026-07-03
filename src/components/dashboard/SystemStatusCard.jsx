import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined';
import { auth } from '../../firebase/config';
import dayjs from '../../utils/dayjs';
import SectionCard from './SectionCard';

function StatusRow({ label, ok, detail, pending }) {
  let icon = <CheckCircleOutlineIcon sx={{ fontSize: 17, color: 'success.main' }} />;
  if (pending) icon = <HourglassEmptyOutlinedIcon sx={{ fontSize: 17, color: 'text.disabled' }} />;

  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', py: 0.875 }}>
      {icon}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" fontWeight={500}>
          {label}
        </Typography>
        {detail && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
            {detail}
          </Typography>
        )}
      </Box>
    </Stack>
  );
}

const FUTURE_SERVICES = ['Cloud Functions', 'Payment Gateway', 'Notification Service'];

function SystemStatusCard({ lastUpdated }) {
  const adminUser = auth.currentUser;
  const lastUpdatedStr = lastUpdated
    ? dayjs(lastUpdated).format('MMM D, YYYY h:mm A')
    : '—';

  return (
    <SectionCard title="System Health">
      <StatusRow label="Firestore" ok detail="Connected — reads active" />
      <Divider />
      <StatusRow
        label="Admin Session"
        ok
        detail={adminUser?.email ?? '—'}
      />
      <Divider />
      <StatusRow label="Last Dashboard Refresh" ok detail={lastUpdatedStr} />
      <Divider />

      <Box sx={{ mt: 1.5 }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
          Future Integrations
        </Typography>
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 0.75 }}>
          {FUTURE_SERVICES.map((s) => (
            <Chip key={s} label={s} size="small" variant="outlined" color="default" />
          ))}
        </Stack>
      </Box>
    </SectionCard>
  );
}

export default SystemStatusCard;
