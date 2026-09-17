import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import ConstructionOutlinedIcon from '@mui/icons-material/ConstructionOutlined';
import NewReleasesOutlinedIcon from '@mui/icons-material/NewReleasesOutlined';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import SectionCard from './SectionCard';
import QuickActionPanel from '../entity/QuickActionPanel';
import StatusChip from '../management/StatusChip';
import EmptyState from '../management/EmptyState';
import LoadingSkeleton from '../management/LoadingSkeleton';
import { getAnnouncementFeed } from '../../services/platformConfigService';
import dayjs from '../../utils/dayjs';

const SEVERITY_OVERRIDES = {
  critical: { color: 'error', label: 'Critical' },
  warning: { color: 'warning', label: 'Warning' },
  info: { color: 'info', label: 'Info' },
};

const STATUS_OVERRIDES = {
  activeAnnouncement: { color: 'success', label: 'Active' },
  activeMaintenance: { color: 'warning', label: 'Active' },
  published: { color: 'success', label: 'Published' },
};

function FeedCategory({ label, item, emptyText, emptyIcon }) {
  return (
    <Box sx={{ py: 1.25 }}>
      <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 0.5 }}>
        {label}
      </Typography>
      {item ? (
        <Box sx={{ mt: 0.5 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', mb: 0.5 }}>
            <Typography variant="body2" fontWeight={600}>{item.title}</Typography>
            <StatusChip status={item.severity} overrides={SEVERITY_OVERRIDES} />
            <StatusChip status={item.statusKey} overrides={STATUS_OVERRIDES} />
          </Stack>
          {item.description && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              {item.description}
            </Typography>
          )}
          {item.updatedAt && (
            <Typography variant="caption" color="text.disabled">
              Last updated {dayjs(item.updatedAt).format('MMM D, YYYY')}
            </Typography>
          )}
        </Box>
      ) : (
        <EmptyState compact icon={emptyIcon} title={emptyText} />
      )}
    </Box>
  );
}

function AnnouncementsWidget({ platformStatus, loading }) {
  const navigate = useNavigate();

  if (loading && !platformStatus) {
    return (
      <SectionCard title="Admin Announcements" subtitle="Maintenance, releases and platform notices">
        <LoadingSkeleton rows={4} columns={2} />
      </SectionCard>
    );
  }

  const feed = getAnnouncementFeed(platformStatus);

  const primary = [
    feed.activeAnnouncement
      ? { label: 'Edit Announcement', icon: EditOutlinedIcon, onClick: () => navigate('/settings') }
      : { label: 'Create Announcement', icon: AddOutlinedIcon, onClick: () => navigate('/settings') },
  ];
  const secondary = [
    { label: 'Open Platform Configuration', icon: SettingsOutlinedIcon, onClick: () => navigate('/settings') },
  ];

  return (
    <SectionCard
      title="Admin Announcements"
      subtitle="Maintenance, releases and platform notices"
      action={<QuickActionPanel primary={primary} secondary={secondary} />}
    >
      <Stack divider={<Divider />}>
        <FeedCategory label="Active Announcement" item={feed.activeAnnouncement} emptyText="No active announcement." emptyIcon={CampaignOutlinedIcon} />
        <FeedCategory label="Scheduled Maintenance" item={feed.scheduledMaintenance} emptyText="No maintenance scheduled." emptyIcon={ConstructionOutlinedIcon} />
        <FeedCategory label="Upcoming Releases" item={feed.upcomingRelease} emptyText="No release information configured." emptyIcon={NewReleasesOutlinedIcon} />
        <FeedCategory label="Known Issues" item={null} emptyText="No known issues reported." emptyIcon={BugReportOutlinedIcon} />
      </Stack>
    </SectionCard>
  );
}

export default AnnouncementsWidget;
