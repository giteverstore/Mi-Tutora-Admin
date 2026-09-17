import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import SectionCard from '../../dashboard/SectionCard';
import TrendLineChart from '../TrendLineChart';
import { chartColors } from '../../../theme/chartColors';

const ROWS = [
  { key: 'newTutors', label: 'New Tutors' },
  { key: 'newStudents', label: 'New Students' },
  { key: 'newRequests', label: 'New Requests' },
];

function GrowthSection({ growth, studentTrend }) {
  return (
    <SectionCard title="Growth" subtitle="New registrations and requests by period" sx={{ mb: 3 }}>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Metric</TableCell>
              <TableCell align="right">Today</TableCell>
              <TableCell align="right">This Week</TableCell>
              <TableCell align="right">This Month</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ROWS.map((row) => (
              <TableRow key={row.key}>
                <TableCell>{row.label}</TableCell>
                <TableCell align="right">{growth.today[row.key]}</TableCell>
                <TableCell align="right">{growth.thisWeek[row.key]}</TableCell>
                <TableCell align="right">{growth.thisMonth[row.key]}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5, mb: 2 }}>
        New Families isn't shown — the schema has no creation-timestamp field on family (parent) records.
      </Typography>
      <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
        New Students — Last 30 Days
      </Typography>
      <Box sx={{ height: 220 }}>
        <TrendLineChart data={studentTrend} xKey="day" yKey="value" color={chartColors.students} />
      </Box>
    </SectionCard>
  );
}

export default GrowthSection;
