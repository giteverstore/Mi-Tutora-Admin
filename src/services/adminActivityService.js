import { AdminActivityRepository } from '../repositories/adminActivityRepository';

export const ACTIVITY_TYPES = {
  VERIFICATION_APPROVED: 'VERIFICATION_APPROVED',
  REPORT_RESOLVED: 'REPORT_RESOLVED',
  PRICING_UPDATED: 'PRICING_UPDATED',
  PLATFORM_CONFIG_CHANGED: 'PLATFORM_CONFIG_CHANGED',
  ANNOUNCEMENT_PUBLISHED: 'ANNOUNCEMENT_PUBLISHED',
  FAMILY_SUSPENDED: 'FAMILY_SUSPENDED',
  FAMILY_REACTIVATED: 'FAMILY_REACTIVATED',
  TUTOR_SUSPENDED: 'TUTOR_SUSPENDED',
  TUTOR_REACTIVATED: 'TUTOR_REACTIVATED',
  STUDENT_DEACTIVATED: 'STUDENT_DEACTIVATED',
  STUDENT_REACTIVATED: 'STUDENT_REACTIVATED',
  STUDENT_UPDATED: 'STUDENT_UPDATED',
};

export function getRecentActivity(count = 20) {
  return AdminActivityRepository.getRecent(count);
}

// Live counterpart of getRecentActivity() — pass { count, onError }.
export function subscribeToRecentActivity(onData, options) {
  return AdminActivityRepository.subscribeToRecent(onData, options);
}

// entity: { entityType, entityId, entityName } — all optional
export function logActivity(type, message, entity = {}) {
  return AdminActivityRepository.record({ type, message, ...entity });
}
