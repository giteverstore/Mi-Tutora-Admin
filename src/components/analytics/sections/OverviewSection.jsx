import Grid from '@mui/material/Grid';
import Groups2OutlinedIcon from '@mui/icons-material/Groups2Outlined';
import FamilyRestroomOutlinedIcon from '@mui/icons-material/FamilyRestroomOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import PlayCircleOutlinedIcon from '@mui/icons-material/PlayCircleOutlined';
import PendingActionsOutlinedIcon from '@mui/icons-material/PendingActionsOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import DashboardStatCard from '../../dashboard/DashboardStatCard';
import { formatNumber } from '../../../utils/format';

function OverviewSection({ overview }) {
  const cards = [
    { id: 'tutors', label: 'Total Tutors', value: overview.totalTutors, icon: SchoolOutlinedIcon, color: 'primary' },
    { id: 'families', label: 'Total Families', value: overview.totalFamilies, icon: FamilyRestroomOutlinedIcon, color: 'info' },
    { id: 'students', label: 'Total Students', value: overview.totalStudents, icon: Groups2OutlinedIcon, color: 'secondary' },
    { id: 'requests', label: 'Total Tuition Requests', value: overview.totalRequests, icon: AssignmentOutlinedIcon, color: 'warning' },
    { id: 'applications', label: 'Total Applications', value: overview.totalApplications, icon: DescriptionOutlinedIcon, color: 'primary' },
    { id: 'activeTuitions', label: 'Active Tuitions', value: overview.activeTuitions, icon: PlayCircleOutlinedIcon, color: 'success' },
    { id: 'pendingVerifications', label: 'Pending Verifications', value: overview.pendingVerifications, icon: PendingActionsOutlinedIcon, color: 'warning' },
    { id: 'openReports', label: 'Open Reports', value: overview.openReports, icon: ReportProblemOutlinedIcon, color: 'error' },
  ];

  return (
    <Grid container spacing={3} sx={{ mb: 3 }}>
      {cards.map((card) => (
        <Grid key={card.id} size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardStatCard icon={card.icon} label={card.label} value={formatNumber(card.value)} color={card.color} />
        </Grid>
      ))}
    </Grid>
  );
}

export default OverviewSection;
