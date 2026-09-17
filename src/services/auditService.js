import { AuditRepository } from '../repositories/auditRepository';

// Maps the existing admin_activity `type` values (see ACTIVITY_TYPES in
// adminActivityService.js) to display metadata for the Audit & Compliance
// Center. VERIFICATION_REJECTED isn't emitted anywhere yet, but is kept here
// so the Audit Center already understands it the day it is.
export const ACTION_TYPE_META = {
  VERIFICATION_APPROVED:   { label: 'Verification Approved',        severity: 'success' },
  VERIFICATION_REJECTED:   { label: 'Verification Rejected',        severity: 'error' },
  TUTOR_SUSPENDED:         { label: 'Tutor Suspended',               severity: 'warning' },
  TUTOR_REACTIVATED:       { label: 'Tutor Reactivated',             severity: 'success' },
  FAMILY_SUSPENDED:        { label: 'Family Suspended',              severity: 'warning' },
  FAMILY_REACTIVATED:      { label: 'Family Reactivated',            severity: 'success' },
  PRICING_UPDATED:         { label: 'Marketplace Pricing Updated',   severity: 'info' },
  ANNOUNCEMENT_PUBLISHED:  { label: 'Announcement Published',        severity: 'info' },
  PLATFORM_CONFIG_CHANGED: { label: 'Platform Configuration Updated',severity: 'info' },
  REPORT_RESOLVED:         { label: 'Report Resolved',               severity: 'success' },
  STUDENT_DEACTIVATED:     { label: 'Student Deactivated',           severity: 'warning' },
  STUDENT_REACTIVATED:     { label: 'Student Reactivated',           severity: 'success' },
  STUDENT_UPDATED:         { label: 'Student Profile Updated',       severity: 'info' },
};

// Action types whose underlying admin_activity record is filed under
// entityType: 'tutor' (verification cases live on the tutor document — see
// verificationRepository.js) but which the Audit Center should link back to
// the Verification queue rather than the Tutors list, for context.
const VERIFICATION_ACTION_TYPES = new Set(['VERIFICATION_APPROVED', 'VERIFICATION_REJECTED']);

const ENTITY_TYPE_LABELS = {
  tutor: 'Tutor',
  family: 'Family',
  student: 'Student',
  report: 'Report',
  pricing: 'Marketplace Pricing',
  platform_config: 'Platform Configuration',
};

export const SEVERITY_STYLES = {
  success: { color: 'success', label: 'Success' },
  info: { color: 'info', label: 'Info' },
  warning: { color: 'warning', label: 'Warning' },
  error: { color: 'error', label: 'Error' },
};

function humanizeType(type) {
  if (!type) return 'Unknown Action';
  return type
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function resolveLinkTarget(record) {
  if (VERIFICATION_ACTION_TYPES.has(record.type) && record.entityType === 'tutor' && record.entityId) {
    return { entity: 'verification', id: record.entityId };
  }
  if (!record.entityType || !record.entityId) return null;
  return { entity: record.entityType, id: record.entityId };
}

// Normalizes a raw admin_activity document into the shape the Audit Center
// UI renders. previousValue/newValue are surfaced only when present on the
// underlying record — the admin_activity log doesn't track them today, so
// they render as "not recorded" rather than being fabricated.
export function normalizeAuditRecord(record) {
  const meta = ACTION_TYPE_META[record.type];
  const linkTarget = resolveLinkTarget(record);

  return {
    ...record,
    actionLabel: meta?.label ?? humanizeType(record.type),
    severity: meta?.severity ?? 'info',
    entityTypeLabel: ENTITY_TYPE_LABELS[record.entityType] ?? record.entityType ?? '—',
    linkEntity: linkTarget?.entity ?? null,
    linkEntityId: linkTarget?.id ?? null,
    previousValue: record.previousValue ?? null,
    newValue: record.newValue ?? null,
  };
}

export function getActionTypeOptions() {
  return Object.entries(ACTION_TYPE_META).map(([value, meta]) => ({ value, label: meta.label }));
}

export function getEntityTypeOptions() {
  return Object.entries(ENTITY_TYPE_LABELS).map(([value, label]) => ({ value, label }));
}

export function getSeverityOptions() {
  return Object.entries(SEVERITY_STYLES).map(([value, meta]) => ({ value, label: meta.label }));
}

// Client-side filtering over already-fetched pages. Keyword/admin/entityType/
// actionType/severity aren't sent to Firestore as `where` clauses — combining
// them with the timestamp orderBy would require new composite indexes, which
// this ticket avoids ("do not redesign Firestore"). Only date range is
// applied server-side (see AuditRepository.getPage).
export function filterAuditRecords(records, filters = {}) {
  const { admin, entityType, actionType, severity, keyword } = filters;
  const term = keyword?.trim().toLowerCase();

  return records.filter((record) => {
    if (admin && record.adminEmail !== admin) return false;
    if (entityType && record.entityType !== entityType) return false;
    if (actionType && record.type !== actionType) return false;
    if (severity && record.severity !== severity) return false;
    if (term) {
      const haystack = `${record.message} ${record.entityName ?? ''} ${record.adminEmail ?? ''}`.toLowerCase();
      if (!haystack.includes(term)) return false;
    }
    return true;
  });
}

export async function getAuditPage({ pageSize, cursor, startDate, endDate } = {}) {
  const { records, cursor: nextCursor, hasMore } = await AuditRepository.getPage({
    pageSize,
    cursor,
    startDate,
    endDate,
  });
  return { records: records.map(normalizeAuditRecord), cursor: nextCursor, hasMore };
}
