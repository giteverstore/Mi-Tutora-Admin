import { VerificationRepository } from '../repositories/verificationRepository';

export function getVerificationQueue() {
  return VerificationRepository.getQueue();
}

export function getVerificationHistory(tutorId) {
  return VerificationRepository.getHistory(tutorId);
}

export function approveVerification(tutorId) {
  return VerificationRepository.approveVerification(tutorId);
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
