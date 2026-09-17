import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import FamilyRestroomOutlinedIcon from '@mui/icons-material/FamilyRestroomOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import SectionCard from './SectionCard';
import Timeline from '../common/Timeline';
import LiveIndicator from './LiveIndicator';
import LoadingSkeleton from '../management/LoadingSkeleton';
import { useAdminActivity } from '../../hooks/useAdminActivity';
import { ACTIVITY_TYPES } from '../../services/adminActivityService';

const ACTIVITY_META = {
  [ACTIVITY_TYPES.VERIFICATION_APPROVED]:   { icon: VerifiedOutlinedIcon,       color: 'success'   },
  [ACTIVITY_TYPES.REPORT_RESOLVED]:         { icon: AssessmentOutlinedIcon,     color: 'info'      },
  [ACTIVITY_TYPES.PRICING_UPDATED]:         { icon: AttachMoneyOutlinedIcon,    color: 'secondary' },
  [ACTIVITY_TYPES.PLATFORM_CONFIG_CHANGED]: { icon: SettingsOutlinedIcon,       color: 'primary'   },
  [ACTIVITY_TYPES.ANNOUNCEMENT_PUBLISHED]:  { icon: CampaignOutlinedIcon,       color: 'warning'   },
  [ACTIVITY_TYPES.FAMILY_SUSPENDED]:        { icon: FamilyRestroomOutlinedIcon, color: 'error'     },
  [ACTIVITY_TYPES.FAMILY_REACTIVATED]:      { icon: FamilyRestroomOutlinedIcon, color: 'success'   },
  [ACTIVITY_TYPES.TUTOR_SUSPENDED]:         { icon: SchoolOutlinedIcon,         color: 'error'     },
  [ACTIVITY_TYPES.TUTOR_REACTIVATED]:       { icon: SchoolOutlinedIcon,         color: 'success'   },
};

function toTimelineEvents(activity) {
  return activity.map((a) => {
    const meta = ACTIVITY_META[a.type] ?? { icon: HistoryOutlinedIcon, color: 'default' };
    return {
      id: a.id,
      title: a.message,
      description: a.adminEmail ? `by ${a.adminEmail}` : undefined,
      date: a.timestamp,
      icon: meta.icon,
      color: meta.color,
    };
  });
}

function ActivityWidget({ maxVisible = 10 }) {
  const { activity, loading, error } = useAdminActivity(maxVisible);

  const action = <LiveIndicator />;

  if (loading && activity.length === 0) {
    return (
      <SectionCard title="Admin Activity" subtitle="Recent administrative actions">
        <LoadingSkeleton rows={4} columns={2} />
      </SectionCard>
    );
  }

  if (error) {
    return (
      <SectionCard title="Admin Activity" subtitle="Recent administrative actions" action={action}>
        <Typography variant="body2" color="error.main">Failed to load activity.</Typography>
      </SectionCard>
    );
  }

  return (
    <SectionCard title="Admin Activity" subtitle="Newest first" action={action}>
      <Box sx={{ maxHeight: 360, overflowY: 'auto', pr: 0.5 }}>
        <Timeline events={toTimelineEvents(activity)} emptyMessage="No administrative actions recorded yet." />
      </Box>
    </SectionCard>
  );
}

export default ActivityWidget;
