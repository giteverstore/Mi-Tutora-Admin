import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import OperationsWidget from '../dashboard/OperationsWidget';
import StatusChip from '../management/StatusChip';
import { SEVERITY_STYLES } from '../../services/auditService';
import dayjs from '../../utils/dayjs';

const CATEGORIES = [
  { key: 'recent', title: 'Recent Administrative Actions', match: () => true },
  { key: 'platform', title: 'Platform Changes', match: (r) => r.type === 'PLATFORM_CONFIG_CHANGED' },
  {
    key: 'verification',
    title: 'Verification Actions',
    match: (r) => r.type === 'VERIFICATION_APPROVED' || r.type === 'VERIFICATION_REJECTED',
  },
  { key: 'pricing', title: 'Pricing Changes', match: (r) => r.type === 'PRICING_UPDATED' },
  {
    key: 'tutor',
    title: 'Tutor Actions',
    match: (r) => r.type === 'TUTOR_SUSPENDED' || r.type === 'TUTOR_REACTIVATED',
  },
  {
    key: 'family',
    title: 'Family Actions',
    match: (r) => r.type === 'FAMILY_SUSPENDED' || r.type === 'FAMILY_REACTIVATED',
  },
  { key: 'announcements', title: 'Announcements', match: (r) => r.type === 'ANNOUNCEMENT_PUBLISHED' },
];

const MAX_ITEMS = 4;

function renderAuditRow(record) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" fontWeight={600} noWrap>
          {record.actionLabel}
        </Typography>
        <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
          {record.entityName || record.entityTypeLabel} · {record.timestamp ? dayjs(record.timestamp).fromNow() : '—'}
        </Typography>
      </Box>
      <StatusChip status={record.severity} overrides={SEVERITY_STYLES} />
    </Stack>
  );
}

/**
 * Category breakdown for the Audit & Compliance dashboard. Purely derived
 * from records already loaded by useAudit() — no additional Firestore reads,
 * so it can never duplicate or diverge from the admin_activity log shown in
 * the table below.
 */
function AuditCategoryOverview({ records, loading }) {
  return (
    <Grid container spacing={2.5} sx={{ mb: 3 }}>
      {CATEGORIES.map(({ key, title, match }) => {
        const items = records.filter(match).slice(0, MAX_ITEMS);
        return (
          <Grid key={key} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
            <OperationsWidget
              title={title}
              items={items}
              loading={loading}
              skeletonCount={3}
              emptyText="No activity yet"
              renderItem={renderAuditRow}
            />
          </Grid>
        );
      })}
    </Grid>
  );
}

export default AuditCategoryOverview;
