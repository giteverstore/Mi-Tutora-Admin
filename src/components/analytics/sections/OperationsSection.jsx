import Grid from '@mui/material/Grid';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import RuleOutlinedIcon from '@mui/icons-material/RuleOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import DashboardStatCard from '../../dashboard/DashboardStatCard';
import ChartCard from '../../dashboard/ChartCard';
import TrendLineChart from '../TrendLineChart';
import { formatNumber } from '../../../utils/format';
import { palette } from '../../../theme/palette';

function OperationsSection({ data }) {
  const { cards, verificationTrend, reportTrend } = data;

  const summaryCards = [
    { id: 'pendingVerification', label: 'Pending Verification', value: formatNumber(cards.pendingVerification), icon: VerifiedOutlinedIcon, color: 'warning' },
    { id: 'averageVerificationTime', label: 'Average Verification Time', value: `${cards.averageVerificationTime}d`, icon: HourglassEmptyOutlinedIcon, color: 'info' },
    { id: 'reports', label: 'Reports', value: formatNumber(cards.reports), icon: AssessmentOutlinedIcon, color: 'error' },
    { id: 'averageResolutionTime', label: 'Average Resolution Time', value: `${cards.averageResolutionTime}d`, icon: RuleOutlinedIcon, color: 'secondary' },
    { id: 'approvalRate', label: 'Approval Rate', value: `${cards.approvalRate}%`, icon: CheckCircleOutlinedIcon, color: 'success' },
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
          <ChartCard title="Verification Trend" subtitle="Last 12 months">
            <TrendLineChart data={verificationTrend} xKey="month" yKey="value" color={palette.warning.main} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Report Trend" subtitle="Last 12 months">
            <TrendLineChart data={reportTrend} xKey="month" yKey="value" color={palette.error.main} />
          </ChartCard>
        </Grid>
      </Grid>
    </>
  );
}

export default OperationsSection;
