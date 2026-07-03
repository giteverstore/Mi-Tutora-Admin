import { Link as RouterLink } from 'react-router-dom';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import FamilyRestroomOutlinedIcon from '@mui/icons-material/FamilyRestroomOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import ReportOutlinedIcon from '@mui/icons-material/ReportOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';

const ENTITY_CONFIG = {
  tutor:       { icon: SchoolOutlinedIcon,            color: 'primary', baseUrl: '/tutors' },
  parent:      { icon: FamilyRestroomOutlinedIcon,    color: 'info',    baseUrl: '/families' },
  student:     { icon: PersonOutlinedIcon,            color: 'secondary', baseUrl: '/students' },
  report:      { icon: ReportOutlinedIcon,            color: 'error',   baseUrl: '/reports' },
  application: { icon: AssignmentOutlinedIcon,        color: 'warning', baseUrl: '/applications' },
};

/**
 * Navigates to an entity detail page with an icon + label chip.
 * Falls back to plain text when the entity type is unknown or id is absent.
 */
function EntityLink({ entity, id, label, fallback = '—' }) {
  const config = ENTITY_CONFIG[entity];
  if (!id || !config) {
    return (
      <Typography variant="body2" color="text.secondary" component="span">
        {label || fallback}
      </Typography>
    );
  }
  const Icon = config.icon;
  return (
    <Link
      component={RouterLink}
      to={`${config.baseUrl}/${id}`}
      underline="hover"
      color={`${config.color}.main`}
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, verticalAlign: 'middle' }}
    >
      <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
        <Icon sx={{ fontSize: 14 }} />
        <Typography variant="body2" color="inherit" fontWeight={500}>
          {label || id}
        </Typography>
      </Stack>
    </Link>
  );
}

export default EntityLink;
