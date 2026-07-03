import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import { ANALYTICS_RANGES } from '../../services/analyticsService';

function AnalyticsRangeFilter({ value, onChange }) {
  return (
    <FormControl size="small" sx={{ minWidth: 200 }}>
      <InputLabel id="analytics-range-label">Date Range</InputLabel>
      <Select
        labelId="analytics-range-label"
        label="Date Range"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {ANALYTICS_RANGES.map((option) => (
          <MenuItem key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
            {option.disabled ? ' (Coming soon)' : ''}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

export default AnalyticsRangeFilter;
