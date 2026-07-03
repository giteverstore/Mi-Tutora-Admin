import Stack from '@mui/material/Stack';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import ClearOutlinedIcon from '@mui/icons-material/ClearOutlined';

const ALL_VALUE = 'all';

function FilterBar({ filters, values, onChange, onClearAll }) {
  const hasActiveFilters = filters.some((filter) => values[filter.key] && values[filter.key] !== ALL_VALUE);

  return (
    <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap', alignItems: 'center', rowGap: 1.5 }}>
      {filters.map((filter) => (
        <FormControl key={filter.key} size="small" sx={{ minWidth: 160 }}>
          <InputLabel id={`${filter.key}-filter-label`}>{filter.label}</InputLabel>
          <Select
            labelId={`${filter.key}-filter-label`}
            label={filter.label}
            value={values[filter.key] ?? ALL_VALUE}
            onChange={(event) => onChange(filter.key, event.target.value)}
          >
            <MenuItem value={ALL_VALUE}>All {filter.label}</MenuItem>
            {filter.options.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      ))}
      {hasActiveFilters && (
        <Button size="small" startIcon={<ClearOutlinedIcon fontSize="small" />} onClick={onClearAll}>
          Clear filters
        </Button>
      )}
    </Stack>
  );
}

export default FilterBar;
