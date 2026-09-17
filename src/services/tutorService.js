import { TutorRepository } from '../repositories/tutorRepository';
import { logActivity, ACTIVITY_TYPES } from './adminActivityService';

function logFailed(err) {
  console.error('[adminActivityService] logActivity failed:', err);
}

export function getTutors() {
  return TutorRepository.getAll();
}

export async function suspendTutor(tutorId, reason, tutorName) {
  await TutorRepository.suspendTutor(tutorId, reason);
  logActivity(ACTIVITY_TYPES.TUTOR_SUSPENDED, `Tutor "${tutorName || tutorId}" suspended`, {
    entityType: 'tutor',
    entityId: tutorId,
    entityName: tutorName ?? null,
  }).catch(logFailed);
}

export async function reactivateTutor(tutorId, tutorName) {
  await TutorRepository.reactivateTutor(tutorId);
  logActivity(ACTIVITY_TYPES.TUTOR_REACTIVATED, `Tutor "${tutorName || tutorId}" reactivated`, {
    entityType: 'tutor',
    entityId: tutorId,
    entityName: tutorName ?? null,
  }).catch(logFailed);
}

export function terminateTutor(tutorId) {
  return TutorRepository.terminateTutor(tutorId);
}

export function resetVerification(tutorId) {
  return TutorRepository.resetVerification(tutorId);
}
