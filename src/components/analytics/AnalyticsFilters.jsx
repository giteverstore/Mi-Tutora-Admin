import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import FilterBar from '../management/FilterBar';

function AnalyticsFilters({ filters, setFilter, clearFilters, categoryOptions, cityOptions }) {
  const handleDateChange = (key) => (event) => setFilter(key, event.target.value);

  const selectFilters = [
    { key: 'category', label: 'Category', options: categoryOptions },
    { key: 'city', label: 'City', options: cityOptions },
  ];

  return (
    <Card elevation={0} sx={{ mb: 3 }}>
      <CardContent>
        <Stack spacing={2}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Start Date"
              type="date"
              size="small"
              value={filters.startDate}
              onChange={handleDateChange('startDate')}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
            <TextField
              label="End Date"
              type="date"
              size="small"
              value={filters.endDate}
              onChange={handleDateChange('endDate')}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
          </Stack>
          <FilterBar filters={selectFilters} values={filters} onChange={setFilter} onClearAll={clearFilters} />
          <Typography variant="caption" color="text.secondary">
            Filters apply to Growth, Categories, Class, Board, Tutor, Request, and Report analytics below. Overview
            totals always reflect the full platform.
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default AnalyticsFilters;
