import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import DashboardStatCard from '../../dashboard/DashboardStatCard';
import AnalyticsFunnelChart from '../AnalyticsFunnelChart';
import { formatNumber } from '../../../utils/format';

function MarketplaceSection({ data }) {
  const { cards, funnel } = data;

  const summaryCards = [
    { id: 'tuitionRequests', label: 'Tuition Requests', value: formatNumber(cards.tuitionRequests), icon: AssignmentOutlinedIcon, color: 'primary' },
    { id: 'applications', label: 'Applications', value: formatNumber(cards.applications), icon: HowToRegOutlinedIcon, color: 'info' },
    { id: 'tutorSelectionRate', label: 'Tutor Selection Rate', value: `${cards.tutorSelectionRate}%`, icon: CheckCircleOutlinedIcon, color: 'success' },
    { id: 'demoBookingRate', label: 'Demo Booking Rate', value: `${cards.demoBookingRate}%`, icon: EventAvailableOutlinedIcon, color: 'secondary' },
    { id: 'hiringRate', label: 'Hiring Rate', value: `${cards.hiringRate}%`, icon: WorkspacePremiumOutlinedIcon, color: 'warning' },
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
      <Card elevation={0}>
        <CardContent>
          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.5 }}>
            Hiring Funnel
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Post created through tutor hired
          </Typography>
          <AnalyticsFunnelChart stages={funnel} />
        </CardContent>
      </Card>
    </>
  );
}

export default MarketplaceSection;
