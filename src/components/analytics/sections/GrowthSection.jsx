import Grid from '@mui/material/Grid';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';
import FamilyRestroomOutlinedIcon from '@mui/icons-material/FamilyRestroomOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined';
import LoopOutlinedIcon from '@mui/icons-material/LoopOutlined';
import DashboardStatCard from '../../dashboard/DashboardStatCard';
import ChartCard from '../../dashboard/ChartCard';
import RegistrationsChart from '../RegistrationsChart';
import { formatNumber } from '../../../utils/format';

function GrowthSection({ data }) {
  const { cards, dailyRegistrations, monthlyRegistrations } = data;

  const summaryCards = [
    { id: 'newTutors', label: 'New Tutors', value: formatNumber(cards.newTutors), icon: PersonAddAltOutlinedIcon, color: 'primary' },
    { id: 'newFamilies', label: 'New Families', value: formatNumber(cards.newFamilies), icon: FamilyRestroomOutlinedIcon, color: 'info' },
    { id: 'newStudents', label: 'New Students', value: formatNumber(cards.newStudents), icon: GroupsOutlinedIcon, color: 'secondary' },
    { id: 'growthRate', label: 'Growth Rate', value: `${cards.growthRate}%`, icon: TrendingUpOutlinedIcon, color: 'success' },
    { id: 'retention', label: 'Retention', value: `${cards.retention}%`, icon: LoopOutlinedIcon, color: 'warning' },
  ];

  return (
    <>
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {summaryCards.map((card) => (
          <Grid key={card.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <DashboardStatCard icon={card.icon} label={card.label} value={card.value} color={card.color} />
          </Grid>
        ))}
      </Grid>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Daily Registrations" subtitle="Last 30 days">
            <RegistrationsChart data={dailyRegistrations} xKey="day" />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Monthly Registrations" subtitle="Last 12 months">
            <RegistrationsChart data={monthlyRegistrations} xKey="month" />
          </ChartCard>
        </Grid>
      </Grid>
    </>
  );
}

export default GrowthSection;
