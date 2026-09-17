import { getActionTypeOptions, getEntityTypeOptions, getSeverityOptions } from '../../services/auditService';

// Mirrors the shape FilterBar already expects ({ key, label, options }),
// matching the pattern used by getVerificationFilters/getReportFilters/etc.
export function getAuditFilters({ adminOptions = [] } = {}) {
  return [
    {
      key: 'entityType',
      label: 'Entity Type',
      options: getEntityTypeOptions(),
    },
    {
      key: 'actionType',
      label: 'Action Type',
      options: getActionTypeOptions(),
    },
    {
      key: 'severity',
      label: 'Severity',
      options: getSeverityOptions(),
    },
    {
      key: 'admin',
      label: 'Admin',
      options: adminOptions.map((email) => ({ value: email, label: email })),
    },
  ];
}
