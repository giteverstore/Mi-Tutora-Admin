import { TutorRepository } from '../repositories/tutorRepository';

export function getTutors() {
  return TutorRepository.getAll();
}

export function suspendTutor(tutorId, reason) {
  return TutorRepository.suspendTutor(tutorId, reason);
}

export function reactivateTutor(tutorId) {
  return TutorRepository.reactivateTutor(tutorId);
}

export function terminateTutor(tutorId) {
  return TutorRepository.terminateTutor(tutorId);
}

export function resetVerification(tutorId) {
  return TutorRepository.resetVerification(tutorId);
}
