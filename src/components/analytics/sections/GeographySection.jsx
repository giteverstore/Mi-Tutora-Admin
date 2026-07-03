import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import EntityTable from '../../management/EntityTable';
import PlaceholderCard from '../../common/PlaceholderCard';
import { formatNumber, formatCurrency } from '../../../utils/format';

const geographyColumns = [
  {
    id: 'city',
    label: 'City',
    minWidth: 140,
    render: (row) => (
      <Typography variant="body2" fontWeight={600}>
        {row.city}
      </Typography>
    ),
  },
  {
    id: 'tutors',
    label: 'Tutors',
    minWidth: 90,
    hideBelow: 'sm',
    render: (row) => <Typography variant="body2">{formatNumber(row.tutors)}</Typography>,
  },
  {
    id: 'families',
    label: 'Families',
    minWidth: 90,
    hideBelow: 'sm',
    render: (row) => <Typography variant="body2">{formatNumber(row.families)}</Typography>,
  },
  {
    id: 'students',
    label: 'Students',
    minWidth: 90,
    hideBelow: 'md',
    render: (row) => <Typography variant="body2">{formatNumber(row.students)}</Typography>,
  },
  {
    id: 'revenue',
    label: 'Revenue',
    minWidth: 120,
    render: (row) => (
      <Typography variant="body2" fontWeight={600}>
        {formatCurrency(row.revenue)}
      </Typography>
    ),
  },
];

function GeographySection({ data }) {
  return (
    <Box>
      <EntityTable columns={geographyColumns} rows={data} getRowId={(row) => row.city} />
      <Box sx={{ mt: 3 }}>
        <PlaceholderCard
          title="India Map View"
          description="A geographic map visualization of tutors, families, and revenue by region is planned for a future phase."
        />
      </Box>
    </Box>
  );
}

export default GeographySection;
