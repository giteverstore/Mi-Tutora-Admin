import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import CompareArrowsOutlinedIcon from '@mui/icons-material/CompareArrowsOutlined';
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';
import EntityHeader from '../entity/EntityHeader';
import StatusChip from '../management/StatusChip';
import InfoRow from '../common/InfoRow';
import EntityLink from '../entity/EntityLink';
import { SEVERITY_STYLES } from '../../services/auditService';
import dayjs from '../../utils/dayjs';

function initialsOf(label) {
  if (!label) return '?';
  return label
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function AuditDetailContent({ record }) {
  if (!record) return null;

  return (
    <Stack spacing={2.5}>
      <EntityHeader
        avatarText={initialsOf(record.actionLabel)}
        name={record.actionLabel}
        platformId={record.type}
        statusChips={[
          <StatusChip key="severity" status={record.severity} overrides={SEVERITY_STYLES} />,
        ]}
      />

      <InfoRow
        icon={HistoryOutlinedIcon}
        label="Timestamp"
        value={record.timestamp ? dayjs(record.timestamp).format('MMM D, YYYY [at] h:mm:ss A') : '—'}
      />
      <InfoRow icon={AdminPanelSettingsOutlinedIcon} label="Admin" value={record.adminEmail || '—'} />
      <InfoRow
        icon={CategoryOutlinedIcon}
        label="Entity"
        value={`${record.entityTypeLabel}${record.entityName ? ` — ${record.entityName}` : ''}`}
      />
      <InfoRow icon={DescriptionOutlinedIcon} label="Description" value={record.message || '—'} />

      <Divider />

      <InfoRow
        icon={CompareArrowsOutlinedIcon}
        label="Previous Value"
        value={record.previousValue ?? 'Not recorded for this action type'}
      />
      <InfoRow
        icon={CompareArrowsOutlinedIcon}
        label="New Value"
        value={record.newValue ?? 'Not recorded for this action type'}
      />

      <Divider />

      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
        <LinkOutlinedIcon fontSize="small" sx={{ color: 'text.secondary', mt: 0.25 }} />
        <Stack spacing={0.5}>
          <Typography variant="caption" color="text.secondary">
            Related Entity
          </Typography>
          {record.linkEntity && record.linkEntityId ? (
            <EntityLink entity={record.linkEntity} id={record.linkEntityId} label={record.entityName} />
          ) : (
            <Typography variant="body2" color="text.secondary">
              Not linked
            </Typography>
          )}
        </Stack>
      </Stack>
    </Stack>
  );
}

export default AuditDetailContent;
