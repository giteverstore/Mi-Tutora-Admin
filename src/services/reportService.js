import { ReportsRepository } from '../repositories/reportsRepository';

export function getReports() { return ReportsRepository.getQueue(); }
export function getReportHistory(reportId) { return ReportsRepository.getHistory(reportId); }
export function assignToMe(reportId) { return ReportsRepository.assignToMe(reportId); }
export function markInProgress(reportId) { return ReportsRepository.markInProgress(reportId); }
export function resolveReport(reportId, resolutionNotes) { return ReportsRepository.resolveReport(reportId, resolutionNotes); }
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
