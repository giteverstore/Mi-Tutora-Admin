import { VerificationRepository } from '../repositories/verificationRepository';
import { logActivity, ACTIVITY_TYPES } from './adminActivityService';

export function getVerificationQueue() {
  return VerificationRepository.getQueue();
}

// Live counterpart of getVerificationQueue() for the dashboard's pending sample — pass { limitCount, onError }.
export function subscribeToPendingQueue(onData, options) {
  return VerificationRepository.subscribeToPendingQueue(onData, options);
}

export function getVerificationHistory(tutorId) {
  return VerificationRepository.getHistory(tutorId);
}

export async function approveVerification(tutorId, tutorName) {
  await VerificationRepository.approveVerification(tutorId);
  logActivity(ACTIVITY_TYPES.VERIFICATION_APPROVED, `Verification approved for "${tutorName || tutorId}"`, {
    entityType: 'tutor',
    entityId: tutorId,
    entityName: tutorName ?? null,
  }).catch((err) => console.error('[adminActivityService] logActivity failed:', err));
}

export function rejectVerification(tutorId, reason) {
  return VerificationRepository.rejectVerification(tutorId, reason);
}

export function requestReupload(tutorId, reason) {
  return VerificationRepository.requestReupload(tutorId, reason);
}

export function getDocumentUrl(storagePath) {
  return VerificationRepository.getDocumentUrl(storagePath);
}

// Static filter options. Category and verificationType are enumerable from the schema.
// Qualification is a free-text field on tutors — not pre-enumerable.
export function getVerificationFilterOptions() {
  return {
    category: ['Competitive', 'International', 'Languages', 'Programming', 'School'],
    verificationType: ['Identity Verification', 'Qualification Verification'],
    qualification: [],
  };
}
