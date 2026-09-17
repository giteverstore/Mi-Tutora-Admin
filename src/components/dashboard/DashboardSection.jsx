import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

function DashboardSection({
  title,
  subtitle,
  action,
  children,
  sx,
  collapsible = false,
  collapsed = false,
  onToggleCollapse,
}) {
  return (
    <Box sx={{ mb: 4, ...sx }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={{ xs: 1, sm: 2 }}
        sx={{ alignItems: { xs: 'flex-start', sm: 'flex-end' }, justifyContent: 'space-between', mb: 2 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" fontWeight={700}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          {action}
          {collapsible && (
            <Tooltip title={collapsed ? 'Expand section' : 'Collapse section'}>
              <IconButton size="small" onClick={onToggleCollapse} aria-label={collapsed ? 'Expand section' : 'Collapse section'}>
                <ExpandMoreIcon
                  fontSize="small"
                  sx={{ transform: collapsed ? 'rotate(-90deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
                />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      </Stack>
      {collapsible ? (
        // unmountOnExit defaults to false — content stays in the DOM, only visually collapsed.
        <Collapse in={!collapsed} timeout="auto">
          {children}
        </Collapse>
      ) : (
        children
      )}
    </Box>
  );
}

export default DashboardSection;
