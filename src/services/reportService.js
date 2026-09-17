import { ReportsRepository } from '../repositories/reportsRepository';
import { logActivity, ACTIVITY_TYPES } from './adminActivityService';

export function getReports() { return ReportsRepository.getQueue(); }
// Live counterpart of getReports() for the dashboard's open-reports sample — pass { limitCount, onError }.
export function subscribeToOpenReports(onData, options) { return ReportsRepository.subscribeToOpenReports(onData, options); }
export function getReportHistory(reportId) { return ReportsRepository.getHistory(reportId); }
export function assignToMe(reportId) { return ReportsRepository.assignToMe(reportId); }
export function markInProgress(reportId) { return ReportsRepository.markInProgress(reportId); }

export async function resolveReport(reportId, resolutionNotes, trackingId) {
  await ReportsRepository.resolveReport(reportId, resolutionNotes);
  logActivity(ACTIVITY_TYPES.REPORT_RESOLVED, `Report ${trackingId || reportId} resolved`, {
    entityType: 'report',
    entityId: reportId,
    entityName: trackingId ?? null,
  }).catch((err) => console.error('[adminActivityService] logActivity failed:', err));
}
export function rejectReport(reportId, reason) { return ReportsRepository.rejectReport(reportId, reason); }
export function escalateReport(reportId, reason) { return ReportsRepository.escalateReport(reportId, reason); }
export function getEvidenceUrl(storagePath) { return ReportsRepository.getEvidenceUrl(storagePath); }

export function getReportFilterOptions() {
  return {
    category: [
      'Parent did not attend demo',
      'Parent unreachable',
      'Fake tuition request',
      'Duplicate lead',
      'Incorrect information',
      'Safety concern',
      'Other',
    ],
  };
}
